package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.support.IntegrationTestBase;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

/** BR-03: Field Officers and District Agronomists belong to exactly one district; a farmer has at most one login. */
class AccountScopeTest extends IntegrationTestBase {

    private String admin;
    private String registrar;
    private World world;

    @BeforeAll
    void setUp() throws Exception {
        admin = login(createUser(unique("admin"), Role.SYSTEM_ADMIN, null, null).getUsername(), PASSWORD);
        registrar = login(createUser(unique("registrar"), Role.UNION_REGISTRAR, null, null).getUsername(), PASSWORD);
        world = createWorld(registrar);
    }

    @ParameterizedTest
    @EnumSource(names = {"FIELD_OFFICER", "DISTRICT_AGRONOMIST"})
    @DisplayName("District staff need a district, and a new district replaces the old one")
    void districtStaffHaveExactlyOneDistrict(Role role) throws Exception {
        create(role, null, null).andExpect(status().isBadRequest());
        create(role, world.districtA(), world.farmerA()).andExpect(status().isBadRequest());
        create(role, 999_999_999L, null).andExpect(status().isNotFound());
        create(role, world.districtA(), null).andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.districtId").value(world.districtA()))
                .andExpect(jsonPath("$.data.farmerId").isEmpty());

        AppUser staff = createUser(unique("staff"), role, world.districtA(), null);
        changeRole(staff, role, world.districtB(), null).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.districtId").value(world.districtB()));
        // Leaving the role also leaves the district.
        changeRole(staff, Role.FINANCE_OFFICER, null, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.districtId").isEmpty());
    }

    @ParameterizedTest
    @EnumSource(names = {"UNION_REGISTRAR", "FINANCE_OFFICER", "SYSTEM_ADMIN"})
    @DisplayName("Union staff work for the whole Union: no district and no farmer record")
    void unionStaffHaveNoDistrict(Role role) throws Exception {
        create(role, world.districtA(), null).andExpect(status().isBadRequest());
        create(role, null, world.farmerA()).andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("A second login for the same farmer is refused (409), when created and when linked later")
    void oneLoginPerFarmer() throws Exception {
        long farmer = newFarmer();
        create(Role.FARMER, world.districtA(), farmer).andExpect(status().isBadRequest());   // the cooperative says it
        create(Role.FARMER, null, farmer).andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.farmerId").value(farmer));

        create(Role.FARMER, null, farmer).andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("farmerId"));
        AppUser registeredAlone = createUser(unique("alone"), Role.FARMER, null, null);
        changeRole(registeredAlone, Role.FARMER, null, farmer).andExpect(status().isConflict());
        assertThat(loginsOf(farmer)).isEqualTo(1);
    }

    @Test
    @DisplayName("Five logins for one farmer at the same moment: exactly one is created (concurrency)")
    void oneLoginPerFarmerAtTheSameMoment() throws Exception {
        long farmer = newFarmer();
        int requests = 5;
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Integer>> answers = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(requests)) {
            for (int i = 0; i < requests; i++) {
                answers.add(pool.submit(() -> {
                    start.await();
                    return create(Role.FARMER, null, farmer).andReturn().getResponse().getStatus();
                }));
            }
            start.countDown();
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> answer : answers) {
                statuses.add(answer.get());
            }
            assertThat(statuses).containsExactlyInAnyOrder(201, 409, 409, 409, 409);
        }
        assertThat(loginsOf(farmer)).isEqualTo(1);
    }

    @Test
    @DisplayName("The database itself refuses both, even without the application")
    void theDatabaseRefusesToo() throws Exception {
        long officer = createUser(unique("officer"), Role.FIELD_OFFICER, world.districtA(), null).getId();
        assertThatThrownBy(() -> jdbc().update("UPDATE app_users SET district_id = NULL WHERE id = ?", officer))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("chk_app_users_role_scope");

        long farmer = newFarmer();
        createUser(unique("first"), Role.FARMER, null, farmer);
        long second = createUser(unique("second"), Role.FARMER, null, null).getId();
        assertThatThrownBy(() -> jdbc().update("UPDATE app_users SET farmer_id = ? WHERE id = ?", farmer, second))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("uq_app_users_farmer_id");
    }

    // ---------- helpers ----------

    private ResultActions create(Role role, Long districtId, Long farmerId) throws Exception {
        String username = unique("scope");
        return mockMvc.perform(post("/api/users").header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("username", username, "email", username + "@example.test", "role", role,
                        "districtId", districtId, "farmerId", farmerId)));
    }

    private ResultActions changeRole(AppUser user, Role role, Long districtId, Long farmerId) throws Exception {
        return mockMvc.perform(patch("/api/users/" + user.getId() + "/role").header("Authorization", bearer(admin))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("role", role, "districtId", districtId, "farmerId", farmerId)));
    }

    private long newFarmer() throws Exception {
        return postForId("/api/farmers", registrar, json("fullName", "One Login", "nationalId", nationalId(),
                "cooperativeId", world.cooperativeA()));
    }

    private int loginsOf(long farmerId) {
        return jdbc().queryForObject("SELECT count(*) FROM app_users WHERE farmer_id = ?", Integer.class, farmerId);
    }

    private JdbcTemplate jdbc() {
        return new JdbcTemplate(dataSource);
    }
}
