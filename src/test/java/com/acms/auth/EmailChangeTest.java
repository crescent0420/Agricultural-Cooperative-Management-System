package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.security.SecureTokens;
import com.acms.support.IntegrationTestBase;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

/** POST /api/auth/me/email: users change their own email address. */
class EmailChangeTest extends IntegrationTestBase {

    private AppUser user;
    private String token;
    private String newEmail;

    @BeforeEach
    void logInAsUser() throws Exception {
        user = createUser(unique("mover"), Role.FINANCE_OFFICER, null, null);
        token = login(user.getUsername(), PASSWORD);
        newEmail = unique("moved") + "@example.test";
    }

    private ResultActions ask(String email, String currentPassword) throws Exception {
        return mockMvc.perform(post("/api/auth/me/email").header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("newEmail", email, "currentPassword", currentPassword)));
    }

    private ResultActions openLink() throws Exception {
        return mockMvc.perform(get("/api/auth/verify-email").param("token", verificationToken(lastEmailTo(newEmail))));
    }

    private AppUser stored() {
        return appUserRepository.findById(user.getId()).orElseThrow();
    }

    @Test
    @DisplayName("Nothing changes until the link is opened; then the new address is verified and the old one is told")
    void changesWithTheLink() throws Exception {
        ask(newEmail.toUpperCase(), PASSWORD).andExpect(status().isOk());
        assertThat(stored().getEmail()).isEqualTo(user.getEmail());
        assertThat(stored().isEmailVerified()).isTrue();
        login(user.getUsername(), PASSWORD);

        openLink().andExpect(status().isOk()).andExpect(jsonPath("$.message").value(
                "Your email address has been changed. ACMS uses the new one from now on."));
        assertThat(stored().getEmail()).isEqualTo(newEmail);
        assertThat(stored().isEmailVerified()).isTrue();
        assertThat(lastEmailTo(user.getEmail()).getText())
                .contains("If you did not do this").doesNotContain(newEmail);
        login(user.getUsername(), PASSWORD);
        openLink().andExpect(status().isBadRequest());   // it works once
        assertThat(new JdbcTemplate(dataSource).queryForList(
                "SELECT event_type FROM audit_log WHERE target_id = ? AND event_type LIKE 'EMAIL_CHANGE%' ORDER BY id",
                String.class, user.getId())).containsExactly("EMAIL_CHANGE_REQUESTED", "EMAIL_CHANGED");
    }

    @Test
    @DisplayName("Refused at once: an address in use (whatever its capitals), one's own address, no address")
    void refusesAddresses() throws Exception {
        AppUser other = createUser(unique("other"), Role.FARMER, null, null);
        ask(other.getEmail().toUpperCase(), PASSWORD).andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("newEmail"));
        ask(user.getEmail(), PASSWORD).andExpect(status().isConflict());
        ask("not-an-address", PASSWORD).andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Refused when the link is opened: someone else took the address in the meantime")
    void addressTakenInTheMeantime() throws Exception {
        ask(newEmail, PASSWORD).andExpect(status().isOk());
        AppUser faster = createUser(unique("faster"), Role.FARMER, null, null);
        faster.changeEmail(newEmail);
        appUserRepository.save(faster);

        openLink().andExpect(status().isConflict());
        assertThat(stored().getEmail()).isEqualTo(user.getEmail());
    }

    @Test
    @DisplayName("A wrong password is refused and written to the audit log")
    void needsThePassword() throws Exception {
        ask(newEmail, SecureTokens.temporaryPassword()).andExpect(status().isBadRequest());
        assertThat(new JdbcTemplate(dataSource).queryForObject(
                "SELECT count(*) FROM audit_log WHERE target_id = ? AND event_type = 'EMAIL_CHANGE_FAILED'",
                Integer.class, user.getId())).isEqualTo(1);
    }

    @Test
    @DisplayName("After a new password, or on a disabled account, the link no longer works")
    void staleLinks() throws Exception {
        ask(newEmail, PASSWORD).andExpect(status().isOk());
        AppUser changed = stored();
        changed.setEnabled(false);
        appUserRepository.save(changed);
        openLink().andExpect(status().isBadRequest());

        changed = stored();
        changed.setEnabled(true);
        changed.changePasswordHash(passwordEncoder.encode(PASSWORD));
        appUserRepository.save(changed);
        openLink().andExpect(status().isBadRequest());
        assertThat(stored().getEmail()).isEqualTo(user.getEmail());
    }

    @Test
    @DisplayName("One email per 2 minutes, and not before the one-time password is replaced")
    void limits() throws Exception {
        ask(newEmail, PASSWORD).andExpect(status().isOk());
        ask(unique("again") + "@example.test", PASSWORD).andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"));

        AppUser reset = stored();
        reset.resetToTemporaryPassword(passwordEncoder.encode(PASSWORD));
        appUserRepository.save(reset);
        token = login(user.getUsername(), PASSWORD);
        ask(newEmail, PASSWORD).andExpect(status().isForbidden());
    }
}
