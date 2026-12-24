package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.support.IntegrationTestBase;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** A user asks for another role; an administrator approves, or denies with a reason. */
class RoleRequestTest extends IntegrationTestBase {

    private static final String MINE = "/api/auth/me/role-request";

    private AppUser user;
    private AppUser admin;
    private String userToken;
    private String adminToken;

    @BeforeEach
    void logInBoth() throws Exception {
        user = createUser(unique("asker"), Role.FARMER, null, null);
        admin = createUser(unique("decider"), Role.SYSTEM_ADMIN, null, null);
        userToken = login(user.getUsername(), PASSWORD);
        adminToken = login(admin.getUsername(), PASSWORD);
    }

    private ResultActions call(MockHttpServletRequestBuilder request, String token, String body) throws Exception {
        return mockMvc.perform(request.header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private long ask(Role role, Long districtId) throws Exception {
        return postForId(MINE, userToken, json("role", role, "districtId", districtId, "reason", "I moved offices"));
    }

    private ResultActions decide(long id, String decision, String token, String body) throws Exception {
        return call(post("/api/role-requests/" + id + "/" + decision), token, body);
    }

    private AppUser stored() {
        return appUserRepository.findById(user.getId()).orElseThrow();
    }

    @Test
    @DisplayName("Approved: the role changes only then, with its district; the user sees it and is told by email")
    void approved() throws Exception {
        long district = seededDistrictId("Huye");
        long id = ask(Role.FIELD_OFFICER, district);
        assertThat(stored().getRole()).isEqualTo(Role.FARMER);
        call(get("/api/role-requests?status=PENDING"), adminToken, "").andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id").value(id))
                .andExpect(jsonPath("$.data.content[0].username").value(user.getUsername()))
                .andExpect(jsonPath("$.data.content[0].reason").value("I moved offices"));

        decide(id, "approve", adminToken, json("districtId", district)).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"))
                .andExpect(jsonPath("$.data.previousRole").value("FARMER"))
                .andExpect(jsonPath("$.data.decidedBy").value(admin.getUsername()));
        assertThat(stored().getRole()).isEqualTo(Role.FIELD_OFFICER);
        assertThat(stored().getDistrict().getId()).isEqualTo(district);
        call(get(MINE), userToken, "").andExpect(jsonPath("$.data.status").value("APPROVED"))
                .andExpect(jsonPath("$.data.decidedBy").doesNotExist());
        assertThat(lastEmailTo(user.getEmail()).getText()).contains("approved", "FIELD_OFFICER");
        decide(id, "deny", adminToken, json("reason", "Too late")).andExpect(status().isConflict());
        assertThat(new JdbcTemplate(dataSource).queryForList(
                "SELECT event_type FROM audit_log WHERE target_id = ? AND event_type LIKE '%ROLE%' ORDER BY id",
                String.class, user.getId()))
                .containsExactly("ROLE_REQUESTED", "USER_ROLE_CHANGED", "ROLE_REQUEST_APPROVED");
    }

    @Test
    @DisplayName("Denied: a reason is required, the user reads it, the role stays, and they may ask again")
    void denied() throws Exception {
        long id = ask(Role.FINANCE_OFFICER, null);
        decide(id, "deny", adminToken, json("reason", " ")).andExpect(status().isBadRequest());
        decide(id, "deny", adminToken, json("reason", "Finance has enough staff")).andExpect(status().isOk());

        assertThat(stored().getRole()).isEqualTo(Role.FARMER);
        call(get(MINE), userToken, "").andExpect(jsonPath("$.data.status").value("DENIED"))
                .andExpect(jsonPath("$.data.denialReason").value("Finance has enough staff"));
        assertThat(lastEmailTo(user.getEmail()).getText()).contains("denied", "Finance has enough staff");
        ask(Role.FINANCE_OFFICER, null);
    }

    @Test
    @DisplayName("One request waits at a time, even with five at the same moment; a cancelled one frees the place")
    void oneAtATime() throws Exception {
        String body = json("role", Role.FINANCE_OFFICER, "reason", "New job");
        Callable<Integer> asking = () -> call(post(MINE), userToken, body).andReturn().getResponse().getStatus();
        try (ExecutorService threads = Executors.newFixedThreadPool(5)) {
            List<Future<Integer>> answers = threads.invokeAll(Stream.generate(() -> asking).limit(5).toList());
            int created = 0;
            for (Future<Integer> answer : answers) {
                created += answer.get() == 201 ? 1 : 0;
            }
            assertThat(created).isEqualTo(1);
        }
        call(delete(MINE), userToken, "").andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CANCELLED"));
        call(delete(MINE), userToken, "").andExpect(status().isNotFound());
        ask(Role.FINANCE_OFFICER, null);
    }

    @Test
    @DisplayName("Refused: the role one has, a missing or needless district, no reason")
    void refusesBadRequests() throws Exception {
        call(post(MINE), userToken, json("role", Role.FARMER, "reason", "x")).andExpect(status().isConflict());
        call(post(MINE), userToken, json("role", Role.FIELD_OFFICER, "reason", "x")).andExpect(status().isBadRequest());
        call(post(MINE), userToken, json("role", Role.FINANCE_OFFICER, "districtId", 1, "reason", "x"))
                .andExpect(status().isBadRequest());
        call(post(MINE), userToken, json("role", Role.FINANCE_OFFICER, "reason", " ")).andExpect(status().isBadRequest());
        call(get(MINE), userToken, "").andExpect(status().isOk()).andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    @DisplayName("Only administrators decide, and never about their own request")
    void whoDecides() throws Exception {
        long id = ask(Role.SYSTEM_ADMIN, null);
        decide(id, "approve", userToken, "{}").andExpect(status().isForbidden());
        call(get("/api/role-requests"), userToken, "").andExpect(status().isForbidden());

        long own = postForId(MINE, adminToken, json("role", Role.UNION_REGISTRAR, "reason", "Back to the field"));
        decide(own, "approve", adminToken, "{}").andExpect(status().isConflict());
        decide(own, "deny", adminToken, json("reason", "x")).andExpect(status().isConflict());
    }
}
