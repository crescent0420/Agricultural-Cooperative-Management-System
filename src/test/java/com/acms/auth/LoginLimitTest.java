package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.security.SecureTokens;
import com.acms.support.IntegrationTestBase;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

/** The login limit through the real API. The counting rules themselves are in LoginAttemptLimiterTest. */
class LoginLimitTest extends IntegrationTestBase {

    private static final String WRONG = SecureTokens.temporaryPassword();
    private static final String HOME = "10.1.0.1";
    private static final String STRANGER = "10.1.0.2";

    @Test
    @DisplayName("After 5 wrong passwords even the right one is refused (429 with Retry-After), and it is audited once")
    void blockedAfterFive() throws Exception {
        String username = createUser(unique("limit"), Role.UNION_REGISTRAR, null, null).getUsername();
        for (int i = 0; i < 5; i++) {
            attempt(username, WRONG, STRANGER).andExpect(status().isUnauthorized());
        }
        for (int i = 0; i < 3; i++) {
            attempt(username, PASSWORD, STRANGER)
                    .andExpect(status().isTooManyRequests())
                    .andExpect(header().exists("Retry-After"))
                    .andExpect(jsonPath("$.success").value(false))
                    .andExpect(jsonPath("$.message").value(containsString("Too many wrong passwords")));
        }
        assertThat(new JdbcTemplate(dataSource).queryForList(
                "SELECT event_type || ' ' || ip_address FROM audit_log WHERE actor_username = ? ORDER BY id",
                String.class, username))
                .hasSize(6).endsWith("LOGIN_FAILURE " + STRANGER, "LOGIN_BLOCKED " + STRANGER);

        attempt(username, PASSWORD, HOME).andExpect(status().isOk());   // the real user, on another connection
    }

    @Test
    @DisplayName("A username that does not exist is blocked in the same way, so the answer reveals nothing")
    void unknownUsername() throws Exception {
        String nobody = unique("nobody");
        for (int i = 0; i < 5; i++) {
            attempt(nobody, WRONG, HOME).andExpect(status().isUnauthorized());
        }
        attempt(nobody, WRONG, HOME).andExpect(status().isTooManyRequests());
    }

    @Test
    @DisplayName("Twelve guesses at the same moment: exactly 5 are checked, 7 are refused")
    void guessesAtTheSameMoment() throws Exception {
        String username = createUser(unique("burst"), Role.UNION_REGISTRAR, null, null).getUsername();
        int guesses = 12;
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Integer>> answers = new ArrayList<>();
        List<Integer> statuses = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(guesses)) {
            for (int i = 0; i < guesses; i++) {
                answers.add(pool.submit(() -> {
                    start.await();
                    return attempt(username, WRONG, HOME).andReturn().getResponse().getStatus();
                }));
            }
            start.countDown();
            for (Future<Integer> answer : answers) {
                statuses.add(answer.get());
            }
        }
        assertThat(statuses).filteredOn(s -> s == 401).hasSize(5);
        assertThat(statuses).filteredOn(s -> s == 429).hasSize(7);
    }

    @Test
    @DisplayName("A blocked user gets back in at once with a new one-time password from the administrator")
    void resetUnblocks() throws Exception {
        AppUser user = createUser(unique("stuck"), Role.UNION_REGISTRAR, null, null);
        for (int i = 0; i < 5; i++) {
            attempt(user.getUsername(), WRONG, HOME);
        }
        attempt(user.getUsername(), PASSWORD, HOME).andExpect(status().isTooManyRequests());

        String admin = login(createUser(unique("limit.admin"), Role.SYSTEM_ADMIN, null, null).getUsername(), PASSWORD);
        mockMvc.perform(post("/api/users/" + user.getId() + "/reset-password").header("Authorization", bearer(admin)))
                .andExpect(status().isOk());
        attempt(user.getUsername(), oneTimePassword(lastEmailTo(user.getEmail())), HOME).andExpect(status().isOk());
    }

    private ResultActions attempt(String username, String password, String address) throws Exception {
        return mockMvc.perform(post("/api/auth/login")
                .with(request -> {
                    request.setRemoteAddr(address);
                    return request;
                })
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("username", username, "password", password)));
    }
}
