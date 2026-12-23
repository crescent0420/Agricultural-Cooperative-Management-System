package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.support.IntegrationTestBase;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.test.web.servlet.ResultActions;

/** PATCH /api/users/{id}: an administrator corrects a username or an email address. */
class AccountDetailsTest extends IntegrationTestBase {

    private AppUser admin;
    private String adminToken;

    @BeforeEach
    void logInAsAdministrator() throws Exception {
        admin = createUser(unique("admin"), Role.SYSTEM_ADMIN, null, null);
        adminToken = login(admin.getUsername(), PASSWORD);
    }

    private ResultActions correct(AppUser user, String username, String email) throws Exception {
        return mockMvc.perform(patch("/api/users/" + user.getId())
                .header("Authorization", bearer(adminToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("username", username, "email", email)));
    }

    private ResultActions tryLogin(String username, String secret) throws Exception {
        return mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("username", username, "password", secret)));
    }

    @Test
    @DisplayName("A new username: the open session goes on, the old name stops working and the user is told")
    void newUsername() throws Exception {
        AppUser user = createUser(unique("old"), Role.FINANCE_OFFICER, null, null);
        String token = login(user.getUsername(), PASSWORD);
        String name = unique("new");

        correct(user, name, user.getEmail()).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.username").value(name))
                .andExpect(jsonPath("$.data.emailVerified").value(true));

        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.data.username").value(name));
        tryLogin(user.getUsername(), PASSWORD).andExpect(status().isUnauthorized());
        tryLogin(name, PASSWORD).andExpect(status().isOk());
        assertThat(lastEmailTo(user.getEmail()).getText()).contains("Username: " + name).doesNotContain("token=");
        assertThat(new JdbcTemplate(dataSource).queryForObject(
                "SELECT details FROM audit_log WHERE event_type = 'USER_DETAILS_CHANGED' AND actor_user_id = ?",
                String.class, admin.getId())).contains(user.getUsername(), name);
    }

    @Test
    @DisplayName("A new email address must be confirmed with the emailed link before the next login")
    void newEmail() throws Exception {
        AppUser user = createUser(unique("mail"), Role.FINANCE_OFFICER, null, null);
        String email = unique("right") + "@example.test";

        correct(user, user.getUsername(), " " + email.toUpperCase()).andExpect(status().isBadRequest());
        correct(user, user.getUsername(), email.toUpperCase()).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value(email))
                .andExpect(jsonPath("$.data.emailVerified").value(false));

        tryLogin(user.getUsername(), PASSWORD).andExpect(status().isUnprocessableContent());
        SimpleMailMessage message = lastEmailTo(email);
        assertThat(message.getText()).contains("Your password stays the same.").doesNotContain("One-time");
        mockMvc.perform(get("/api/auth/verify-email").param("token", verificationToken(message)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value(
                        "Your email address is verified. You can now log in with your usual password."));
        tryLogin(user.getUsername(), PASSWORD).andExpect(status().isOk());
    }

    @Test
    @DisplayName("An account that never logged in gets everything again; what went to the wrong address stops working")
    void correctsAWrongAddress() throws Exception {
        String username = unique("typo");
        String wrong = username + "@wrong.test";
        long id = postForId("/api/users", adminToken, json("username", username, "email", wrong, "role",
                "FINANCE_OFFICER"));
        SimpleMailMessage lost = lastEmailTo(wrong);

        correct(appUserRepository.findById(id).orElseThrow(), username, username + "@right.test")
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/verify-email").param("token", verificationToken(lost)))
                .andExpect(status().isBadRequest());
        SimpleMailMessage fresh = lastEmailTo(username + "@right.test");
        mockMvc.perform(get("/api/auth/verify-email").param("token", verificationToken(fresh)))
                .andExpect(status().isOk());
        tryLogin(username, oneTimePassword(lost)).andExpect(status().isUnauthorized());
        tryLogin(username, oneTimePassword(fresh)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Moving a disabled account to another address frees the old one, without an email")
    void freesAnAddress() throws Exception {
        AppUser old = createUser(unique("former"), Role.FARMER, null, null);
        String address = old.getEmail();
        old.setEnabled(false);
        appUserRepository.save(old);

        correct(old, old.getUsername(), unique("former") + "@example.test").andExpect(status().isOk());
        verify(mailSender, never()).send(any(SimpleMailMessage.class));
        postForId("/api/users", adminToken, json("username", unique("fresh"), "email", address, "role", "FARMER"));
    }

    @Test
    @DisplayName("Refused: a name or address in use, the administrator's own address, a bad value, another role")
    void refusals() throws Exception {
        AppUser user = createUser(unique("one"), Role.FARMER, null, null);
        AppUser other = createUser(unique("two"), Role.FARMER, null, null);

        correct(user, other.getUsername(), user.getEmail()).andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("username"));
        correct(user, user.getUsername(), other.getEmail()).andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("email"));
        correct(admin, admin.getUsername(), unique("me") + "@example.test").andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("email"));
        correct(user, "Not Allowed", user.getEmail()).andExpect(status().isBadRequest());

        String farmer = login(user.getUsername(), PASSWORD);
        mockMvc.perform(patch("/api/users/" + user.getId()).header("Authorization", bearer(farmer))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("username", "x.y.z", "email", "x@example.test"))).andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Saving without a change sends no email and writes nothing in the audit log")
    void nothingChanged() throws Exception {
        AppUser user = createUser(unique("same"), Role.FARMER, null, null);
        correct(user, user.getUsername(), user.getEmail()).andExpect(status().isOk());
        verify(mailSender, never()).send(any(SimpleMailMessage.class));
        assertThat(new JdbcTemplate(dataSource).queryForObject(
                "SELECT count(*) FROM audit_log WHERE event_type = 'USER_DETAILS_CHANGED' AND target_id = ?",
                Integer.class, user.getId())).isZero();
    }
}
