package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.config.DemoDataSeeder;
import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.security.SecureTokens;
import com.acms.support.IntegrationTestBase;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

/** An administrator makes a link; a visitor with it looks around and cannot change anything (BR-33). */
class DemoLinkTest extends IntegrationTestBase {

    private JdbcTemplate jdbc;
    private String admin;

    @BeforeEach
    void setUp() throws Exception {
        jdbc = new JdbcTemplate(dataSource);
        openDemoRegistrar();
        AppUser administrator = createUser(unique("admin"), Role.SYSTEM_ADMIN, null, null);
        admin = login(administrator.getUsername(), PASSWORD);
    }

    /** The same account as the seeded one; DemoDataSeederTest may have left the real one behind. */
    private void openDemoRegistrar() {
        String email = "demo.registrar@" + DemoDataSeeder.EMAIL_DOMAIN;
        if (!appUserRepository.existsByUsername("demo.registrar")) {
            String hash = passwordEncoder.encode(SecureTokens.temporaryPassword());
            AppUser user = new AppUser("demo.registrar", email, hash, Role.UNION_REGISTRAR);
            user.markEmailVerified();
            user.changePasswordHash(hash);
            appUserRepository.save(user);
        }
        jdbc.update("UPDATE app_users SET email = ?, enabled = TRUE WHERE username = 'demo.registrar'", email);
    }

    private ResultActions create(String accessToken, Object label, Object days) throws Exception {
        return mockMvc.perform(post("/api/demo-links").header("Authorization", bearer(accessToken))
                .contentType(MediaType.APPLICATION_JSON).content(json("label", label, "days", days)));
    }

    private record Link(int id, String token) {
    }

    private Link link() throws Exception {
        String body = create(admin, unique("Interview"), 7).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return new Link(JsonPath.read(body, "$.data.id"), JsonPath.read(body, "$.data.token"));
    }

    private ResultActions open(String linkToken, Object role) throws Exception {
        return mockMvc.perform(post("/api/auth/demo").contentType(MediaType.APPLICATION_JSON)
                .content(json("token", linkToken, "role", role)));
    }

    private String visit(Link link) throws Exception {
        return JsonPath.read(open(link.token(), "UNION_REGISTRAR").andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(), "$.data.accessToken");
    }

    private ResultActions me(String accessToken) throws Exception {
        return mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(accessToken)));
    }

    private void expectStopped(Link link, String visitor) throws Exception {
        mockMvc.perform(get("/api/auth/demo").param("token", link.token())).andExpect(status().isBadRequest());
        open(link.token(), "UNION_REGISTRAR").andExpect(status().isBadRequest());
        me(visitor).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("With the link a visitor chooses a role and reads what it reads; the opening is counted")
    void looksAround() throws Exception {
        Link link = link();
        mockMvc.perform(get("/api/auth/demo").param("token", link.token())).andExpect(status().isOk())
                .andExpect(jsonPath("$.data[?(@ == 'UNION_REGISTRAR')]").isNotEmpty())
                .andExpect(jsonPath("$.data[?(@ == 'SYSTEM_ADMIN')]").isEmpty());

        String visitor = visit(link);
        me(visitor).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.demo").value(true))
                .andExpect(jsonPath("$.data.role").value("UNION_REGISTRAR"));
        mockMvc.perform(get("/api/farmers").header("Authorization", bearer(visitor))).andExpect(status().isOk());
        mockMvc.perform(get("/api/demo-links").header("Authorization", bearer(visitor)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/demo-links").param("size", "1").param("sortBy", "id")
                        .header("Authorization", bearer(admin))).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id").value(link.id()))
                .andExpect(jsonPath("$.data.content[0].timesOpened").value(1))
                .andExpect(jsonPath("$.data.content[0].working").value(true))
                .andExpect(jsonPath("$.data.content[0].token").doesNotExist());
    }

    @Test
    @DisplayName("A visitor changes nothing, not even the demo account; a normal login of the role still can")
    void changesNothing() throws Exception {
        String visitor = visit(link());
        String name = unique("demo-coop");
        String cooperative = json("name", name, "districtId", seededDistrictId("Huye"));

        mockMvc.perform(post("/api/cooperatives").header("Authorization", bearer(visitor))
                        .contentType(MediaType.APPLICATION_JSON).content(cooperative))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(
                        "This is a demo: you can look at everything, but not change anything."));
        mockMvc.perform(patch("/api/auth/me").header("Authorization", bearer(visitor))
                .contentType(MediaType.APPLICATION_JSON).content(json("fullName", "Visitor")))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/auth/change-password").header("Authorization", bearer(visitor))
                .contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/auth/me/picture").header("Authorization", bearer(visitor)))
                .andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("SELECT count(*) FROM cooperatives WHERE name = ?", Integer.class, name)).isZero();

        AppUser registrar = createUser(unique("registrar"), Role.UNION_REGISTRAR, null, null);
        String normal = login(registrar.getUsername(), PASSWORD);
        me(normal).andExpect(jsonPath("$.data.demo").value(false));
        mockMvc.perform(post("/api/cooperatives").header("Authorization", bearer(normal))
                .contentType(MediaType.APPLICATION_JSON).content(cooperative)).andExpect(status().isCreated());
    }

    @Test
    @DisplayName("Turned off or past its end date, the link stops at once, also for a visitor who is inside")
    void stops() throws Exception {
        Link link = link();
        String visitor = visit(link);
        String turnOff = "/api/demo-links/" + link.id() + "/turn-off";
        mockMvc.perform(post(turnOff).header("Authorization", bearer(admin))).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.working").value(false));
        expectStopped(link, visitor);
        mockMvc.perform(post(turnOff).header("Authorization", bearer(admin))).andExpect(status().isConflict());
        assertThat(jdbc.queryForList("SELECT event_type FROM audit_log WHERE target_type = 'DEMO_LINK' AND target_id = ? "
                + "ORDER BY id", String.class, link.id())).containsExactly("DEMO_LINK_CREATED", "DEMO_LINK_TURNED_OFF");

        Link old = link();
        visitor = visit(old);
        jdbc.update("UPDATE demo_links SET expires_at = now() - interval '1 second' WHERE id = ?", old.id());
        expectStopped(old, visitor);
    }

    @Test
    @DisplayName("Only an administrator makes links, for 1 to 30 days; only the hash of the link is stored")
    void makingLinks() throws Exception {
        AppUser registrar = createUser(unique("registrar"), Role.UNION_REGISTRAR, null, null);
        create(login(registrar.getUsername(), PASSWORD), "A friend", 7).andExpect(status().isForbidden());
        create(admin, " ", 7).andExpect(status().isBadRequest());
        create(admin, "A friend", 0).andExpect(status().isBadRequest());
        create(admin, "A friend", 31).andExpect(status().isBadRequest());

        Link link = link();
        assertThat(jdbc.queryForObject("SELECT token_hash FROM demo_links WHERE id = ?", String.class, link.id()))
                .isEqualTo(SecureTokens.sha256Hex(link.token()));
    }

    @Test
    @DisplayName("Not open: without a real link, as administrator, or when the demo account has a real address or is disabled")
    void staysClosed() throws Exception {
        mockMvc.perform(get("/api/auth/demo")).andExpect(status().isBadRequest());
        open(SecureTokens.urlToken(), "UNION_REGISTRAR").andExpect(status().isBadRequest());

        Link link = link();
        open(link.token(), "SYSTEM_ADMIN").andExpect(status().isNotFound());
        open(link.token(), null).andExpect(status().isBadRequest());
        jdbc.update("UPDATE app_users SET email = ? WHERE username = 'demo.registrar'", unique("real") + "@example.test");
        open(link.token(), "UNION_REGISTRAR").andExpect(status().isNotFound());
        openDemoRegistrar();
        jdbc.update("UPDATE app_users SET enabled = FALSE WHERE username = 'demo.registrar'");
        open(link.token(), "UNION_REGISTRAR").andExpect(status().isNotFound());
        openDemoRegistrar();
    }
}
