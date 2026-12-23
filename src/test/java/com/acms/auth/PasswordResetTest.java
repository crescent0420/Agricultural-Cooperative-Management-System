package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.after;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.security.SecureTokens;
import com.acms.support.IntegrationTestBase;
import com.jayway.jsonpath.JsonPath;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.test.web.servlet.ResultActions;

/** The emailed password reset link, what makes it stop working, and what a stranger can learn (nothing). */
class PasswordResetTest extends IntegrationTestBase {

    // Random on every run, so no password is written in the code.
    private static final String NEW_PASSWORD = SecureTokens.temporaryPassword();
    private static final String OTHER_PASSWORD = SecureTokens.temporaryPassword();

    @Test
    @DisplayName("Full journey: ask, receive the link, choose a new password; old password and old token stop working")
    void fullJourney() throws Exception {
        AppUser user = farmer();
        String oldToken = login(user.getUsername(), PASSWORD);

        // Capital letters and spaces in the typed address do not matter.
        askForLink(user.getEmail().toUpperCase()).andExpect(status().isOk());
        SimpleMailMessage email = resetEmail(user);
        String link = verificationToken(email);
        assertThat(email.getText()).contains("http://localhost/reset-password?token=" + link)
                .doesNotContain("/api/auth/");
        assertThat(jdbc().queryForObject("SELECT token_hash FROM password_reset_tokens WHERE user_id = ?",
                String.class, user.getId())).as("only a hash is stored").hasSize(64).isNotEqualTo(link);

        // Asking changes nothing yet.
        login(user.getUsername(), PASSWORD);

        reset(link, NEW_PASSWORD).andExpect(status().isOk());
        loginAttempt(user, PASSWORD).andExpect(status().isUnauthorized());
        loginAttempt(user, NEW_PASSWORD).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.mustChangePassword").value(false));
        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(oldToken)))
                .andExpect(status().isUnauthorized());

        reset(link, OTHER_PASSWORD).andExpect(status().isBadRequest());   // works once
        assertThat(auditEvents(user)).containsSubsequence(
                "PASSWORD_RESET_REQUESTED true", "PASSWORD_RESET true", "PASSWORD_RESET_FAILED false");
    }

    @Test
    @DisplayName("Unknown address and disabled account: the same answer as a real one, and no email")
    void theAnswerRevealsNothing() throws Exception {
        AppUser disabled = farmer();
        disabled.setEnabled(false);
        appUserRepository.save(disabled);

        String real = message(askForLink(farmer().getEmail()));
        verify(mailSender, timeout(5000).times(1)).send(any(SimpleMailMessage.class));
        assertThat(message(askForLink(unique("nobody") + "@example.test"))).isEqualTo(real);
        assertThat(message(askForLink(disabled.getEmail()))).isEqualTo(real);
        verify(mailSender, after(500).times(1)).send(any(SimpleMailMessage.class));   // still only the first one

        askForLink("not-an-email").andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Six requests at the same moment send one email; after 2 minutes a new link replaces the old one")
    void oneEmailPerTwoMinutes() throws Exception {
        AppUser user = farmer();
        int people = 6;
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Integer>> answers = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(people)) {
            for (int i = 0; i < people; i++) {
                answers.add(pool.submit(() -> {
                    start.await();
                    return askForLink(user.getEmail()).andReturn().getResponse().getStatus();
                }));
            }
            start.countDown();
            for (Future<Integer> answer : answers) {
                assertThat(answer.get()).isEqualTo(200);
            }
        }
        verify(mailSender, after(500).times(1)).send(any(SimpleMailMessage.class));
        String firstLink = verificationToken(resetEmail(user));

        jdbc().update("UPDATE password_reset_tokens SET created_at = created_at - INTERVAL '3 minutes' WHERE user_id = ?",
                user.getId());
        jdbc().update("UPDATE app_users SET password_changed_at = password_changed_at - INTERVAL '1 hour' WHERE id = ?",
                user.getId());
        askForLink(user.getEmail()).andExpect(status().isOk());
        verify(mailSender, timeout(5000).times(2)).send(any(SimpleMailMessage.class));
        String secondLink = verificationToken(resetEmail(user));

        assertThat(secondLink).isNotEqualTo(firstLink);
        reset(firstLink, NEW_PASSWORD).andExpect(status().isBadRequest());
        reset(secondLink, NEW_PASSWORD).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Fake, expired, disabled-account and outdated links are refused")
    void linksThatStopWorking() throws Exception {
        reset("fake-token-123", NEW_PASSWORD).andExpect(status().isBadRequest());

        AppUser late = farmer();
        String expired = linkFor(late);
        jdbc().update("UPDATE password_reset_tokens SET expires_at = now() - INTERVAL '1 second' WHERE user_id = ?",
                late.getId());
        reset(expired, NEW_PASSWORD).andExpect(status().isBadRequest());

        AppUser blocked = farmer();
        String blockedLink = linkFor(blocked);
        jdbc().update("UPDATE app_users SET enabled = FALSE WHERE id = ?", blocked.getId());
        reset(blockedLink, NEW_PASSWORD).andExpect(status().isBadRequest());

        // The user remembered the password after all and changed it: the forgotten link must not undo that.
        AppUser remembered = farmer();
        String outdated = linkFor(remembered);
        mockMvc.perform(post("/api/auth/change-password")
                        .header("Authorization", bearer(login(remembered.getUsername(), PASSWORD)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("currentPassword", PASSWORD, "newPassword", OTHER_PASSWORD)))
                .andExpect(status().isNoContent());
        reset(outdated, NEW_PASSWORD).andExpect(status().isBadRequest());
        login(remembered.getUsername(), OTHER_PASSWORD);
    }

    @Test
    @DisplayName("A refused password (too short, too long, contains the username, unchanged) does not use up the link")
    void weakPasswordKeepsTheLink() throws Exception {
        AppUser user = farmer();
        String link = linkFor(user);
        reset(link, "short").andExpect(status().isBadRequest());
        reset(link, "my-" + user.getUsername() + "-2026").andExpect(status().isBadRequest());
        reset(link, PASSWORD).andExpect(status().isBadRequest());
        reset(link, "x".repeat(73)).andExpect(status().isBadRequest());   // login accepts at most 72
        reset(link, "é".repeat(40)).andExpect(status().isBadRequest());   // 80 bytes: more than BCrypt can use
        reset(link, NEW_PASSWORD).andExpect(status().isOk());
    }

    @Test
    @DisplayName("A new user who lost the account email can still get in: the link also verifies the address")
    void neverVerifiedAccount() throws Exception {
        String username = unique("lostmail");
        AppUser user = appUserRepository.save(new AppUser(username, username + "@example.test",
                passwordEncoder.encode(PASSWORD), Role.FARMER));
        loginAttempt(user, PASSWORD).andExpect(status().is(422));

        reset(linkFor(user), NEW_PASSWORD).andExpect(status().isOk());
        loginAttempt(user, NEW_PASSWORD).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.mustChangePassword").value(false));
    }

    // ---------- helpers ----------

    private AppUser farmer() {
        return createUser(unique("reset"), Role.FARMER, null, null);
    }

    private ResultActions askForLink(String email) throws Exception {
        return mockMvc.perform(post("/api/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                .content(json("email", email)));
    }

    private ResultActions reset(String token, String newPassword) throws Exception {
        return mockMvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON)
                .content(json("token", token, "newPassword", newPassword)));
    }

    private ResultActions loginAttempt(AppUser user, String password) throws Exception {
        return mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json("username", user.getUsername(), "password", password)));
    }

    private String linkFor(AppUser user) throws Exception {
        askForLink(user.getEmail()).andExpect(status().isOk());
        return verificationToken(resetEmail(user));
    }

    /** This email is sent on a background thread, so wait for it first. */
    private SimpleMailMessage resetEmail(AppUser user) {
        verify(mailSender, timeout(5000).atLeastOnce()).send(
                ArgumentMatchers.<SimpleMailMessage>argThat(message ->
                        message != null && message.getTo() != null && user.getEmail().equals(message.getTo()[0])));
        return lastEmailTo(user.getEmail());
    }

    private static String message(ResultActions answer) throws Exception {
        return JsonPath.read(answer.andExpect(status().isOk()).andReturn().getResponse().getContentAsString(),
                "$.message");
    }

    private List<String> auditEvents(AppUser user) {
        return jdbc().queryForList(
                "SELECT event_type || ' ' || success FROM audit_log WHERE target_id = ? AND target_type = 'USER' ORDER BY id",
                String.class, user.getId());
    }

    private JdbcTemplate jdbc() {
        return new JdbcTemplate(dataSource);
    }
}
