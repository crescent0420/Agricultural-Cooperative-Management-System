package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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

/** POST /api/auth/me/username: users change their own username. */
class UsernameChangeTest extends IntegrationTestBase {

    private AppUser user;
    private String token;

    @BeforeEach
    void logInAsUser() throws Exception {
        user = createUser(unique("before"), Role.FINANCE_OFFICER, null, null);
        token = login(user.getUsername(), PASSWORD);
    }

    private ResultActions change(String username, String currentPassword) throws Exception {
        return mockMvc.perform(post("/api/auth/me/username").header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("username", username, "currentPassword", currentPassword)));
    }

    private String stored() {
        return appUserRepository.findById(user.getId()).orElseThrow().getUsername();
    }

    @Test
    @DisplayName("The open session goes on, the next login needs the new username, and the user is told by email")
    void changes() throws Exception {
        String wanted = unique("after");
        change(wanted, PASSWORD).andExpect(status().isOk()).andExpect(jsonPath("$.data.username").value(wanted));

        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(token)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.username").value(wanted));
        login(wanted, PASSWORD);
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("username", user.getUsername(), "password", PASSWORD))).andExpect(status().isUnauthorized());
        assertThat(lastEmailTo(user.getEmail()).getText()).contains(wanted);
        assertThat(new JdbcTemplate(dataSource).queryForObject(
                "SELECT details FROM audit_log WHERE target_id = ? AND event_type = 'USERNAME_CHANGED'",
                String.class, user.getId())).isEqualTo("Username changed from " + user.getUsername() + " to " + wanted);
    }

    @Test
    @DisplayName("Refused: a username in use, one's own, one with wrong characters, one that is in the password")
    void refusesUsernames() throws Exception {
        AppUser other = createUser(unique("other"), Role.FARMER, null, null);
        change(other.getUsername(), PASSWORD).andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("username"));
        change(user.getUsername(), PASSWORD).andExpect(status().isConflict());
        change("Not Valid", PASSWORD).andExpect(status().isBadRequest());
        change("password", PASSWORD).andExpect(status().isBadRequest());
        assertThat(stored()).isEqualTo(user.getUsername());
    }

    @Test
    @DisplayName("Needs the current password, and not before the one-time password is replaced")
    void needsThePassword() throws Exception {
        change(unique("after"), SecureTokens.temporaryPassword()).andExpect(status().isBadRequest());

        AppUser reset = appUserRepository.findById(user.getId()).orElseThrow();
        reset.resetToTemporaryPassword(passwordEncoder.encode(PASSWORD));
        appUserRepository.save(reset);
        token = login(user.getUsername(), PASSWORD);
        change(unique("after"), PASSWORD).andExpect(status().isForbidden());
        assertThat(stored()).isEqualTo(user.getUsername());
    }
}
