package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.support.IntegrationTestBase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

/** PATCH /api/auth/me: what users can change about their own account. */
class OwnAccountTest extends IntegrationTestBase {

    private ResultActions rename(String token, String fullName) throws Exception {
        return mockMvc.perform(patch("/api/auth/me")
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json("fullName", fullName)));
    }

    @Test
    @DisplayName("A user sets their own full name; it is trimmed, remembered and written to the audit log")
    void setsOwnName() throws Exception {
        AppUser user = createUser(unique("own.name"), Role.FINANCE_OFFICER, null, null);
        String token = login(user.getUsername(), PASSWORD);

        rename(token, "  Uwase Aline ")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Uwase Aline"))
                .andExpect(jsonPath("$.data.username").value(user.getUsername()));

        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.data.fullName").value("Uwase Aline"));
        Integer entries = new JdbcTemplate(dataSource).queryForObject(
                "SELECT count(*) FROM audit_log WHERE event_type = 'PROFILE_UPDATED' AND actor_user_id = ?",
                Integer.class, user.getId());
        assertThat(entries).isEqualTo(1);
    }

    @Test
    @DisplayName("An empty name removes it, and a name that is too long is refused")
    void clearsAndLimitsTheName() throws Exception {
        AppUser user = createUser(unique("own.name"), Role.FINANCE_OFFICER, null, null);
        String token = login(user.getUsername(), PASSWORD);
        rename(token, "Uwase").andExpect(status().isOk());

        rename(token, "   ").andExpect(status().isOk()).andExpect(jsonPath("$.data.fullName").isEmpty());
        rename(token, "a".repeat(151)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("fullName"));
    }

    @Test
    @DisplayName("Only the name can change: a role or username in the request is ignored")
    void nothingElseChanges() throws Exception {
        AppUser user = createUser(unique("own.name"), Role.FINANCE_OFFICER, null, null);
        String token = login(user.getUsername(), PASSWORD);

        mockMvc.perform(patch("/api/auth/me").header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("fullName", "Uwase", "role", "SYSTEM_ADMIN", "username", "someone.else")))
                .andExpect(jsonPath("$.data.role").value("FINANCE_OFFICER"))
                .andExpect(jsonPath("$.data.username").value(user.getUsername()));
    }

    @Test
    @DisplayName("A farmer's name comes from the farmer record and cannot be changed here")
    void farmersKeepTheirRegisteredName() throws Exception {
        AppUser registrar = createUser(unique("registrar"), Role.UNION_REGISTRAR, null, null);
        World world = createWorld(login(registrar.getUsername(), PASSWORD));
        AppUser farmer = createUser(unique("farmer"), Role.FARMER, null, world.farmerA());
        String token = login(farmer.getUsername(), PASSWORD);

        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.data.fullName").value("Test Farmer A"));
        rename(token, "Somebody Else").andExpect(status().isUnprocessableContent());
    }

    @Test
    @DisplayName("Not possible without logging in, or before the one-time password is replaced")
    void needsAFinishedLogin() throws Exception {
        mockMvc.perform(patch("/api/auth/me").contentType(MediaType.APPLICATION_JSON)
                .content(json("fullName", "Uwase"))).andExpect(status().isUnauthorized());

        AppUser user = createUser(unique("one.time"), Role.FINANCE_OFFICER, null, null);
        user.resetToTemporaryPassword(passwordEncoder.encode(PASSWORD));
        appUserRepository.save(user);
        rename(login(user.getUsername(), PASSWORD), "Uwase").andExpect(status().isForbidden());
    }
}
