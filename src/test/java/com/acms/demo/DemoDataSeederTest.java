package com.acms.demo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.config.DemoDataSeeder;
import com.acms.config.DemoSeasonSeeder;
import com.acms.support.IntegrationTestBase;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;

/** Step 10: the demo accounts the README lists - created only on an empty system, all usable at once. */
@Order(2)
class DemoDataSeederTest extends IntegrationTestBase {

    private static final String DEMO_PASSWORD = "Demo-Password-2026!";

    @Autowired
    private DemoDataSeeder seeder;

    @BeforeAll
    void emptyTheSystem() {
        // Safe only because the base class has checked this is acms_test (see FirstUserRegistrationTest).
        new JdbcTemplate(dataSource).execute(
                "TRUNCATE TABLE app_users, cooperatives, seasons, trainings, crop_programmes, permit_attempts, audit_log "
                        + "RESTART IDENTITY CASCADE");
    }

    @Test
    @DisplayName("Empty system: one account per role, the admin first; every account can log in at once; "
            + "running it again changes nothing; a short password is refused")
    void seedsAnEmptySystemOnce() throws Exception {
        assertThat(seeder.seed(DEMO_PASSWORD)).containsExactly(
                "demo.admin", "demo.registrar", "demo.finance", "demo.officer", "demo.agronomist",
                "demo.officer.musanze", "demo.farmer", "demo.farmer.musanze", "demo.farmer.jean",
                "demo.farmer.claudine");

        // the first account is the System Admin, so the first-user rule still holds
        assertThat(new JdbcTemplate(dataSource).queryForObject(
                "SELECT role FROM app_users ORDER BY id LIMIT 1", String.class)).isEqualTo("SYSTEM_ADMIN");

        // no forced password change: the demo can start straight away
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json("username", "demo.registrar", "password", DEMO_PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.mustChangePassword").value(false));

        String officer = login("demo.officer", DEMO_PASSWORD);
        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(officer)))
                .andExpect(jsonPath("$.data.role").value("FIELD_OFFICER"))
                .andExpect(jsonPath("$.data.districtId").value((int) seededDistrictId("Huye")));

        // the farmer account is linked to a farmer registered the normal way (real membership number)
        String farmer = login("demo.farmer", DEMO_PASSWORD);
        mockMvc.perform(get("/api/me/profile").header("Authorization", bearer(farmer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Aline Uwase"))
                .andExpect(jsonPath("$.data.membershipNumber").value(org.hamcrest.Matchers.startsWith("RCU-")));

        checkTheHarvestSeason(officer, farmer);
        checkTheOpenSeason(farmer);

        // the system is no longer empty: a second run (for example the next start-up) does nothing
        assertThat(seeder.seed(DEMO_PASSWORD)).isEmpty();
        assertThat(new JdbcTemplate(dataSource).queryForObject("SELECT count(*) FROM app_users", Integer.class))
                .isEqualTo(10);

        assertThatThrownBy(() -> seeder.seed("short"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("DEMO_SEED_PASSWORD");
    }

    /** Season 1: results in every stage, and the corrected one shows its new grade. */
    private void checkTheHarvestSeason(String officer, String farmer) throws Exception {
        String registrar = login("demo.registrar", DEMO_PASSWORD);
        int season = seasonId(registrar, DemoSeasonSeeder.HARVEST_SEASON);
        mockMvc.perform(get("/api/seasons/" + season).header("Authorization", bearer(registrar)))
                .andExpect(jsonPath("$.data.enrolmentOpen").value(false));

        // Aline 87.50 = A; Jean 65.25 = C, corrected to 70.25 = B; Claudine, Aline (soya) and Eric not published
        mockMvc.perform(get("/api/reports/grade-distribution?seasonId=" + season)
                        .header("Authorization", bearer(registrar)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totals.published").value(2))
                .andExpect(jsonPath("$.data.totals.notYetPublished").value(3))
                .andExpect(jsonPath("$.data.totals.averageFinalScore").value(78.88));
        assertThat(jdbc().queryForList(
                "SELECT status || ' ' || coalesce(grade, '-') FROM inspection_results ORDER BY id", String.class))
                .containsExactly("PUBLISHED A", "PUBLISHED B", "SUBMITTED C", "DRAFT -", "DRAFT -");

        // everyone paid in full
        mockMvc.perform(get("/api/reports/outstanding-contributions?seasonId=" + season)
                        .header("Authorization", bearer(registrar)))
                .andExpect(jsonPath("$.data.totals.outstanding").value(0.0));

        mockMvc.perform(get("/api/offerings/assigned-to-me").header("Authorization", bearer(officer)))
                .andExpect(jsonPath("$.data.totalElements").value(4));
        mockMvc.perform(get("/api/me/results").header("Authorization", bearer(farmer)))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].grade").value("A"));
    }

    /** Season 2: open for enrolment, partly paid, with a permit that is valid today. */
    private void checkTheOpenSeason(String farmer) throws Exception {
        String registrar = login("demo.registrar", DEMO_PASSWORD);
        int season = seasonId(registrar, DemoSeasonSeeder.OPEN_SEASON);
        mockMvc.perform(get("/api/seasons/" + season).header("Authorization", bearer(registrar)))
                .andExpect(jsonPath("$.data.enrolmentOpen").value(true));

        // 3 enrolled (Aline, Jean, Eric), the cancelled enrolment gave its place back, one offering is full
        mockMvc.perform(get("/api/reports/offering-capacity?seasonId=" + season)
                        .header("Authorization", bearer(registrar)))
                .andExpect(jsonPath("$.data.totals.enrolled").value(3))
                .andExpect(jsonPath("$.data.totals.maxParticipants").value(31))
                .andExpect(jsonPath("$.data.totals.fullOfferings").value(1));

        // 50 000 + 20 000 + 10 000 + 25 000 confirmed of 200 000; 10 000 pending; the failed payment never counts
        mockMvc.perform(get("/api/reports/outstanding-contributions?seasonId=" + season)
                        .header("Authorization", bearer(registrar)))
                .andExpect(jsonPath("$.data.totals.outstanding").value(95000.0))
                .andExpect(jsonPath("$.data.totals.pendingPayments").value(10000.0));

        String permits = mockMvc.perform(get("/api/me/permits").header("Authorization", bearer(farmer)))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andReturn().getResponse().getContentAsString();
        String number = JsonPath.read(permits, "$.data.content[0].permitNumber");
        mockMvc.perform(get("/api/permits/verify/" + number).header("Authorization", bearer(registrar)))
                .andExpect(jsonPath("$.data.valid").value(true));

        // Aline can still enrol in Climbing beans, live in the demonstration; Claudine cannot (20% paid)
        int beans = jdbc().queryForObject("""
                SELECT o.id FROM programme_offerings o JOIN crop_programmes p ON p.id = o.programme_id
                 WHERE p.name = 'Climbing beans' AND o.season_id = ?""", Integer.class, season);
        mockMvc.perform(post("/api/offerings/" + beans + "/enrolments")
                        .header("Authorization", bearer(login("demo.farmer.claudine", DEMO_PASSWORD))))
                .andExpect(status().is(422));
        mockMvc.perform(post("/api/offerings/" + beans + "/enrolments").header("Authorization", bearer(farmer)))
                .andExpect(status().isCreated());
    }

    private int seasonId(String token, String name) throws Exception {
        String page = mockMvc.perform(get("/api/seasons").param("name", name).header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(page, "$.data.content[0].id");
    }

    private JdbcTemplate jdbc() {
        return new JdbcTemplate(dataSource);
    }
}
