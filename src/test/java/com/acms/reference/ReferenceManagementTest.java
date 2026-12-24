package com.acms.reference;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.config.TimeConfig;
import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.support.IntegrationTestBase;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

/** The Registrar keeps cooperatives, crop programmes and trainings; district staff read those of their district. */
class ReferenceManagementTest extends IntegrationTestBase {

    private static final long NOBODY = 999_999_999L;

    private World world;
    private AppUser officerA;
    private String registrar;
    private String officer;      // district A
    private String agronomistB;  // district B

    @BeforeAll
    void createWorldAndUsers() throws Exception {
        registrar = login(createUser(unique("ref.registrar"), Role.UNION_REGISTRAR, null, null).getUsername(), PASSWORD);
        world = createWorld(registrar);
        officerA = createUser(unique("ref.officer"), Role.FIELD_OFFICER, world.districtA(), null);
        officer = login(officerA.getUsername(), PASSWORD);
        agronomistB = login(createUser(unique("ref.agro"), Role.DISTRICT_AGRONOMIST, world.districtB(), null)
                .getUsername(), PASSWORD);
    }

    private ResultActions call(HttpMethod method, String url, String token, String body) throws Exception {
        var request = request(method, url).header("Authorization", bearer(token));
        return mockMvc.perform(body == null ? request : request.contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions read(String url, String token) throws Exception {
        return call(HttpMethod.GET, url, token, null);
    }

    private long training() throws Exception {
        return postForId("/api/trainings", registrar, json("name", unique("Training")));
    }

    private long programme(String name) throws Exception {
        return postForId("/api/programmes", registrar, json("name", name, "districtId", world.districtA()));
    }

    @Test
    @DisplayName("A training is created and renamed; the same name in other letters is refused (409)")
    void trainings() throws Exception {
        String first = unique("Soil care");
        String second = unique("Pest control");
        postForId("/api/trainings", registrar, json("name", first));
        long id = postForId("/api/trainings", registrar, json("name", "  " + second + " "));

        read("/api/trainings/" + id, officer).andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value(second));
        call(HttpMethod.POST, "/api/trainings", registrar, json("name", first.toUpperCase())).andExpect(status().isConflict());
        call(HttpMethod.PUT, "/api/trainings/" + id, registrar, json("name", first)).andExpect(status().isConflict());

        String renamed = second + " II";
        call(HttpMethod.PUT, "/api/trainings/" + id, registrar, json("name", renamed)).andExpect(status().isOk());
        read("/api/trainings?size=1&sortBy=id&direction=desc", officer).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].name").value(renamed));
        read("/api/trainings/" + NOBODY, officer).andExpect(status().isNotFound());
        call(HttpMethod.PUT, "/api/trainings/" + id, officer, json("name", "x")).andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("A cooperative is renamed, never to a name its district already has; staff see their own district only")
    void cooperatives() throws Exception {
        String taken = unique("Taken coop");
        postForId("/api/cooperatives", registrar, json("name", taken, "districtId", world.districtA()));
        long id = postForId("/api/cooperatives", registrar, json("name", unique("Coop"), "districtId", world.districtA()));
        String url = "/api/cooperatives/" + id;

        call(HttpMethod.POST, "/api/cooperatives", registrar, json("name", taken, "districtId", world.districtA()))
                .andExpect(status().isConflict());
        call(HttpMethod.POST, "/api/cooperatives", registrar, json("name", taken, "districtId", NOBODY))
                .andExpect(status().isNotFound());
        call(HttpMethod.PUT, url, registrar, json("name", taken)).andExpect(status().isConflict());
        String renamed = unique("Renamed coop");
        call(HttpMethod.PUT, url, registrar, json("name", renamed)).andExpect(status().isOk());

        read(url, officer).andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value(renamed));
        read(url, agronomistB).andExpect(status().isForbidden());
        read("/api/cooperatives?size=100", officer).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[*].districtId", everyItem(is((int) world.districtA()))));
        read("/api/cooperatives?districtId=" + world.districtA(), agronomistB).andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("A crop programme is renamed, never to a name its district already has; staff see their own district only")
    void programmes() throws Exception {
        String taken = unique("Maize");
        programme(taken);
        long id = programme(unique("Beans"));
        String url = "/api/programmes/" + id;

        call(HttpMethod.POST, "/api/programmes", registrar, json("name", taken, "districtId", world.districtA()))
                .andExpect(status().isConflict());
        call(HttpMethod.POST, "/api/programmes", registrar, json("name", taken, "districtId", NOBODY))
                .andExpect(status().isNotFound());
        call(HttpMethod.PUT, url, registrar, json("name", taken)).andExpect(status().isConflict());
        String renamed = unique("Climbing beans");
        call(HttpMethod.PUT, url, registrar, json("name", renamed)).andExpect(status().isOk());

        read(url, officer).andExpect(status().isOk()).andExpect(jsonPath("$.data.name").value(renamed));
        read(url, agronomistB).andExpect(status().isForbidden());
        read("/api/programmes?districtId=" + world.districtA(), agronomistB).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(0));
        read("/api/programmes?size=100", officer).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[*].districtId", everyItem(is((int) world.districtA()))));
        read("/api/programmes/" + NOBODY, registrar).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Prerequisites: added once, missing until the farmer's training is recorded, removable")
    void prerequisites() throws Exception {
        long training = training();
        long programme = programme(unique("Coffee"));
        String url = "/api/programmes/" + programme + "/prerequisites";
        String missing = "/api/farmers/" + world.farmerA() + "/missing-prerequisites?programmeId=" + programme;

        call(HttpMethod.POST, url, registrar, json("trainingId", NOBODY)).andExpect(status().isNotFound());
        call(HttpMethod.POST, url, registrar, json("trainingId", training)).andExpect(status().isCreated());
        call(HttpMethod.POST, url, registrar, json("trainingId", training)).andExpect(status().isConflict());
        read(missing, officer).andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].id", contains((int) training)));

        String records = "/api/farmers/" + world.farmerA() + "/trainings";
        LocalDate today = LocalDate.now(TimeConfig.KIGALI);
        String done = json("trainingId", training, "completedOn", today.minusDays(1));
        call(HttpMethod.POST, records, registrar, json("trainingId", training, "completedOn", today.plusDays(2)))
                .andExpect(status().isBadRequest());
        call(HttpMethod.POST, records, registrar, done).andExpect(status().isCreated());
        call(HttpMethod.POST, records, registrar, done).andExpect(status().isConflict());
        read(records + "?sortBy=id&direction=desc", officer).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].trainingId").value(training));
        read(records, agronomistB).andExpect(status().isForbidden());
        read(missing, officer).andExpect(jsonPath("$.data").isEmpty());

        call(HttpMethod.DELETE, url + "/" + training, registrar, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.prerequisites").isEmpty());
        call(HttpMethod.DELETE, url + "/" + training, registrar, null).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Prerequisites cannot change while a farmer is enrolled in the programme (409)")
    void prerequisitesAreFixedWhileFarmersAreEnrolled() throws Exception {
        long training = training();
        long programme = programme(unique("Tea"));
        String url = "/api/programmes/" + programme + "/prerequisites";
        call(HttpMethod.POST, url, registrar, json("trainingId", training)).andExpect(status().isCreated());

        LocalDate today = LocalDate.now(TimeConfig.KIGALI);
        long season = postForId("/api/seasons", registrar, json("name", unique("Ref Season"), "startsOn", today,
                "endsOn", today.plusDays(120), "maxLandHectares", 5, "distributionDate", today.plusDays(10)));
        long offering = postForId("/api/offerings", registrar, json("programmeId", programme, "seasonId", season,
                "fieldOfficerId", officerA.getId(), "hectaresPerParticipant", 1.0, "maxParticipants", 5));
        // Enrolment rules are tested in EnrolmentTest, so the row is inserted directly.
        new JdbcTemplate(dataSource).update(
                "INSERT INTO enrolments (offering_id, farmer_id, hectares, enrolled_by) VALUES (?, ?, 1.0, ?)",
                offering, world.farmerA(), officerA.getId());

        call(HttpMethod.POST, url, registrar, json("trainingId", training())).andExpect(status().isConflict());
        call(HttpMethod.DELETE, url + "/" + training, registrar, null).andExpect(status().isConflict());
    }
}
