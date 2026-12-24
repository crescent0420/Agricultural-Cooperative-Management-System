package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.config.DemoDataSeeder;
import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.exception.ResourceNotFoundException;
import com.acms.security.SecureTokens;
import com.acms.service.DemoLoginService;
import com.acms.service.JwtTokenService;
import com.acms.support.IntegrationTestBase;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

/** "Open the demo as...": visitors look around without a password and cannot change anything (BR-33). */
class DemoLoginTest extends IntegrationTestBase {

    @Autowired
    private JwtTokenService jwtTokenService;

    /** The same account as the seeded one; DemoDataSeederTest may have left the real one behind. */
    @BeforeEach
    void demoRegistrar() {
        JdbcTemplate jdbc = new JdbcTemplate(dataSource);
        if (!appUserRepository.existsByUsername("demo.registrar")) {
            String hash = passwordEncoder.encode(SecureTokens.temporaryPassword());
            AppUser user = new AppUser("demo.registrar", "demo.registrar@" + DemoDataSeeder.EMAIL_DOMAIN, hash,
                    Role.UNION_REGISTRAR);
            user.markEmailVerified();
            user.changePasswordHash(hash);
            appUserRepository.save(user);
        }
        jdbc.update("UPDATE app_users SET email = ?, enabled = TRUE WHERE username = 'demo.registrar'",
                "demo.registrar@" + DemoDataSeeder.EMAIL_DOMAIN);
    }

    private ResultActions open(Object role) throws Exception {
        return mockMvc.perform(post("/api/auth/demo").contentType(MediaType.APPLICATION_JSON)
                .content(json("role", role)));
    }

    private String demoToken() throws Exception {
        return JsonPath.read(open("UNION_REGISTRAR").andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(), "$.data.accessToken");
    }

    @Test
    @DisplayName("A visitor opens the demo without a password and reads what the role reads")
    void looksAround() throws Exception {
        mockMvc.perform(get("/api/auth/demo")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data[?(@ == 'UNION_REGISTRAR')]").isNotEmpty())
                .andExpect(jsonPath("$.data[?(@ == 'SYSTEM_ADMIN')]").isEmpty());

        String token = demoToken();
        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(token))).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.demo").value(true))
                .andExpect(jsonPath("$.data.role").value("UNION_REGISTRAR"));
        mockMvc.perform(get("/api/farmers").header("Authorization", bearer(token))).andExpect(status().isOk());
        mockMvc.perform(get("/api/users").header("Authorization", bearer(token))).andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Every change is refused, also to the demo account itself; a normal login of the role still works")
    void changesNothing() throws Exception {
        String token = demoToken();
        String name = unique("demo-coop");
        String cooperative = json("name", name, "districtId", seededDistrictId("Huye"));

        mockMvc.perform(post("/api/cooperatives").header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON).content(cooperative))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(
                        "This is a demo: you can look at everything, but not change anything."));
        mockMvc.perform(patch("/api/auth/me").header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON).content(json("fullName", "Visitor")))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/auth/change-password").header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/auth/me/picture").header("Authorization", bearer(token)))
                .andExpect(status().isForbidden());
        assertThat(new JdbcTemplate(dataSource).queryForObject(
                "SELECT count(*) FROM cooperatives WHERE name = ?", Integer.class, name)).isZero();

        AppUser registrar = createUser(unique("registrar"), Role.UNION_REGISTRAR, null, null);
        String normal = login(registrar.getUsername(), PASSWORD);
        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(normal)))
                .andExpect(jsonPath("$.data.demo").value(false));
        mockMvc.perform(post("/api/cooperatives").header("Authorization", bearer(normal))
                .contentType(MediaType.APPLICATION_JSON).content(cooperative)).andExpect(status().isCreated());
    }

    @Test
    @DisplayName("Not open: the administrator, an account with a real email address, a disabled one, or the demo off")
    void staysClosed() throws Exception {
        open("SYSTEM_ADMIN").andExpect(status().isNotFound());
        open(null).andExpect(status().isBadRequest());

        JdbcTemplate jdbc = new JdbcTemplate(dataSource);
        jdbc.update("UPDATE app_users SET email = ? WHERE username = 'demo.registrar'", unique("real") + "@example.test");
        open("UNION_REGISTRAR").andExpect(status().isNotFound());
        demoRegistrar();
        jdbc.update("UPDATE app_users SET enabled = FALSE WHERE username = 'demo.registrar'");
        open("UNION_REGISTRAR").andExpect(status().isNotFound());
        demoRegistrar();

        DemoLoginService off = new DemoLoginService(false, appUserRepository, jwtTokenService);
        assertThat(off.roles()).isEmpty();
        assertThatThrownBy(() -> off.login(Role.UNION_REGISTRAR)).isInstanceOf(ResourceNotFoundException.class);
    }
}
