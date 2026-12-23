package com.acms.config;

import com.acms.dto.ContributionAdjustmentRequest;
import com.acms.dto.ContributionRequest;
import com.acms.dto.CropProgrammeRequest;
import com.acms.dto.FarmerTrainingRequest;
import com.acms.dto.InspectionRequest;
import com.acms.dto.PaymentRequest;
import com.acms.dto.PrerequisiteRequest;
import com.acms.dto.ProgrammeOfferingRequest;
import com.acms.dto.ScoreEntry;
import com.acms.dto.SeasonRequest;
import com.acms.dto.TrainingRequest;
import com.acms.entity.AppUser;
import com.acms.enums.PaymentMethod;
import com.acms.repository.AppUserRepository;
import com.acms.service.ContributionService;
import com.acms.service.CropProgrammeService;
import com.acms.service.EnrolmentService;
import com.acms.service.FarmerTrainingService;
import com.acms.service.InspectionService;
import com.acms.service.PaymentService;
import com.acms.service.PermitService;
import com.acms.service.ProgrammeOfferingService;
import com.acms.service.ResultService;
import com.acms.service.SeasonService;
import com.acms.service.TrainingService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The seasons of the demo data, so that every dashboard and report has something to show:
 *
 *  Season 1, harvest time    window closed, everyone enrolled and fully paid; results in every stage
 *                            (published, corrected, waiting for approval, draft)
 *  Season 2, enrolling now   window open; paid in full, partly, or too little to enrol; one permit issued,
 *                            one full offering, one cancelled enrolment, one pending and one failed payment
 *
 * Every step goes through the normal services, as the demo user who would really do it. So the demo data obeys
 * every business rule and leaves the normal audit trail; a rule that changes breaks DemoDataSeederTest.
 * Dates are counted from today, so the seasons look the same on whatever day the demo database is created.
 */
@Component
@RequiredArgsConstructor
public class DemoSeasonSeeder {

    public static final String HARVEST_SEASON = "Demo season 1 (harvest)";
    public static final String OPEN_SEASON = "Demo season 2 (enrolling now)";

    private final AppUserRepository userRepository;
    private final TrainingService trainingService;
    private final CropProgrammeService programmeService;
    private final FarmerTrainingService farmerTrainingService;
    private final SeasonService seasonService;
    private final ProgrammeOfferingService offeringService;
    private final ContributionService contributionService;
    private final PaymentService paymentService;
    private final EnrolmentService enrolmentService;
    private final InspectionService inspectionService;
    private final ResultService resultService;
    private final PermitService permitService;
    private final Clock clock;   // Kigali time, see TimeConfig

    @PersistenceContext
    private EntityManager entityManager;

    /** A demo login; farmerId and districtId are null for users who have none. */
    private record Person(Long userId, Long farmerId, Long districtId) {
    }

    private record Programmes(Long maize, Long soya, Long beans, Long potatoes) {
    }

    /** MANDATORY: part of DemoDataSeeder's transaction, so the demo data is created completely or not at all. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void createSeasons() {
        Programmes programmes = programmesAndTrainings();
        harvestSeason(programmes);
        openSeason(programmes);
    }

    // ---------- crop programmes, their prerequisite trainings, and who completed them ----------

    private Programmes programmesAndTrainings() {
        Person registrar = person("demo.registrar");
        Long huye = person("demo.officer").districtId();
        Long musanze = person("demo.officer.musanze").districtId();

        Long goodPractice = training("Good agricultural practice");
        Long fertiliser = training("Safe use of fertiliser");
        Long storage = training("Post-harvest storage");

        Programmes programmes = new Programmes(
                programme("Hybrid maize", huye, goodPractice, fertiliser),
                programme("Soya beans", huye, goodPractice),
                programme("Climbing beans", huye, goodPractice, storage),
                programme("Irish potatoes", musanze, goodPractice));

        completed(registrar, "demo.farmer", goodPractice, fertiliser, storage);
        completed(registrar, "demo.farmer.jean", goodPractice, fertiliser, storage);
        completed(registrar, "demo.farmer.claudine", goodPractice, fertiliser);   // no storage: may not grow beans
        completed(registrar, "demo.farmer.musanze", goodPractice);
        return programmes;
    }

    // ---------- season 1: inputs were distributed, the crops are being inspected ----------

    private void harvestSeason(Programmes programmes) {
        LocalDate today = LocalDate.now(clock);
        Long season = season(HARVEST_SEASON, today.minusDays(100), today.plusDays(60), today.minusDays(80));
        Long maize = offering(programmes.maize(), season, "demo.officer", 20);
        Long soya = offering(programmes.soya(), season, "demo.officer", 10);
        Long potatoes = offering(programmes.potatoes(), season, "demo.officer.musanze", 15);

        payConfirmed(contribution("demo.farmer", season, "40000"), "40000", PaymentMethod.MOBILE_MONEY, "S1-ALINE");
        Long jeanOwes = contribution("demo.farmer.jean", season, "45000");
        as("demo.finance", () -> contributionService.adjust(jeanOwes, new ContributionAdjustmentRequest(
                new BigDecimal("40000"), "Returned one unopened bag of fertiliser")));
        payConfirmed(jeanOwes, "15000", PaymentMethod.MOBILE_MONEY, "S1-JEAN-1");
        payConfirmed(jeanOwes, "25000", PaymentMethod.BANK_TRANSFER, "S1-JEAN-2");
        payConfirmed(contribution("demo.farmer.claudine", season, "40000"), "40000",
                PaymentMethod.MOBILE_MONEY, "S1-CLAUDINE");
        payConfirmed(contribution("demo.farmer.musanze", season, "40000"), "40000",
                PaymentMethod.BANK_TRANSFER, "S1-ERIC");

        openWindow(season);
        Long alineMaize = enrol("demo.farmer", maize);
        Long alineSoya = enrol("demo.farmer", soya);
        Long jeanMaize = enrol("demo.farmer.jean", maize);
        Long claudineMaize = enrol("demo.farmer.claudine", maize);
        Long ericPotatoes = enrol("demo.farmer.musanze", potatoes);
        as("demo.registrar", () -> seasonService.closeWindow(season, person("demo.registrar").userId()));

        List<Long> maizeInspections = inspections("demo.officer", maize);
        List<Long> soyaInspections = inspections("demo.officer", soya);
        List<Long> potatoInspections = inspections("demo.officer.musanze", potatoes);

        // published: Aline 87.50 = A
        Long aline = scores("demo.officer", alineMaize, maizeInspections, "9", "18", "8");
        submit(aline);
        as("demo.agronomist", () -> resultService.approve(aline));

        // published, then corrected: Jean 65.25 = C becomes 70.25 = B
        Long jean = scores("demo.officer", jeanMaize, maizeInspections, "7", "13", "6");
        submit(jean);
        as("demo.agronomist", () -> resultService.approve(jean));
        as("demo.agronomist", () -> resultService.correct(jean, maizeInspections.get(2), new BigDecimal("8"),
                "Second visit: the pests were already under control"));

        // waiting for the District Agronomist: Claudine 62.50 = C
        submit(scores("demo.officer", claudineMaize, maizeInspections, "6", "12", "7"));

        // drafts: not every inspection has a score yet
        scores("demo.officer", alineSoya, soyaInspections, "8", "15");
        scores("demo.officer.musanze", ericPotatoes, potatoInspections, "7");
    }

    // ---------- season 2: farmers are paying and enrolling ----------

    private void openSeason(Programmes programmes) {
        LocalDate today = LocalDate.now(clock);
        Long season = season(OPEN_SEASON, today.plusDays(30), today.plusDays(180), today.plusDays(45));
        Long maize = offering(programmes.maize(), season, "demo.officer", 20);
        Long beans = offering(programmes.beans(), season, "demo.officer", 10);
        Long potatoes = offering(programmes.potatoes(), season, "demo.officer.musanze", 1);
        openWindow(season);

        // Aline: 100% paid, enrolled, permit issued; she may still enrol in Climbing beans during the demonstration
        payConfirmed(contribution("demo.farmer", season, "50000"), "50000", PaymentMethod.MOBILE_MONEY, "S2-ALINE");
        Long alineMaize = enrol("demo.farmer", maize);
        as("demo.farmer", () -> permitService.generate(alineMaize));

        // Jean: 40% paid, so he may enrol but not collect yet; one payment is waiting for confirmation
        Long jean = contribution("demo.farmer.jean", season, "50000");
        payConfirmed(jean, "20000", PaymentMethod.MOBILE_MONEY, "S2-JEAN-1");
        requestPayment(jean, "10000", PaymentMethod.MOBILE_MONEY, "S2-JEAN-2");
        enrol("demo.farmer.jean", maize);
        Long jeanBeans = enrol("demo.farmer.jean", beans);
        as("demo.farmer.jean", () -> enrolmentService.cancel(jeanBeans, "The second field is not ready this season"));

        // Claudine: 20% paid and a failed payment, so she may not enrol yet
        Long claudine = contribution("demo.farmer.claudine", season, "50000");
        payConfirmed(claudine, "10000", PaymentMethod.MOBILE_MONEY, "S2-CLAUDINE-1");
        Long failed = requestPayment(claudine, "15000", PaymentMethod.MOBILE_MONEY, "S2-CLAUDINE-2");
        as("demo.finance", () -> paymentService.fail(failed, "Not enough money in the mobile money account"));

        // Eric: half paid, and he took the only place, so this offering is full
        payConfirmed(contribution("demo.farmer.musanze", season, "50000"), "25000",
                PaymentMethod.BANK_TRANSFER, "S2-ERIC");
        enrol("demo.farmer.musanze", potatoes);
    }

    // ---------- one step each, through the normal services ----------

    /** Reused when it already exists: reference data can be older than the first user account. */
    private Long training(String name) {
        return existingId("SELECT t.id FROM Training t WHERE lower(t.name) = lower(:name)", name, null)
                .orElseGet(() -> as("demo.registrar", () -> trainingService.create(new TrainingRequest(name))).id());
    }

    private Long programme(String name, Long districtId, Long... prerequisites) {
        Optional<Long> existing = existingId(
                "SELECT p.id FROM CropProgramme p WHERE lower(p.name) = lower(:name) AND p.district.id = :districtId",
                name, districtId);
        if (existing.isPresent()) {
            return existing.get();
        }
        Long id = as("demo.registrar", () -> programmeService.create(new CropProgrammeRequest(name, districtId))).id();
        for (Long trainingId : prerequisites) {
            as("demo.registrar", () -> programmeService.addPrerequisite(id, new PrerequisiteRequest(trainingId)));
        }
        return id;
    }

    private void completed(Person registrar, String farmer, Long... trainings) {
        Long farmerId = person(farmer).farmerId();
        for (Long trainingId : trainings) {
            as(registrar.userId(), () -> farmerTrainingService.record(farmerId,
                    new FarmerTrainingRequest(trainingId, LocalDate.now(clock).minusDays(120))));
        }
    }

    private Long season(String name, LocalDate startsOn, LocalDate endsOn, LocalDate distributionDate) {
        return as("demo.registrar", () -> seasonService.create(
                new SeasonRequest(name, startsOn, endsOn, new BigDecimal("2.00"), distributionDate),
                person("demo.registrar").userId())).id();
    }

    private void openWindow(Long seasonId) {
        as("demo.registrar", () -> seasonService.openWindow(seasonId, person("demo.registrar").userId()));
    }

    private Long offering(Long programmeId, Long seasonId, String officer, int places) {
        return as("demo.registrar", () -> offeringService.create(new ProgrammeOfferingRequest(
                programmeId, seasonId, person(officer).userId(), new BigDecimal("0.50"), places))).id();
    }

    private Long contribution(String farmer, Long seasonId, String amountDue) {
        return as("demo.finance", () -> contributionService.create(new ContributionRequest(
                person(farmer).farmerId(), seasonId, new BigDecimal(amountDue)))).id();
    }

    private Long requestPayment(Long contributionId, String amount, PaymentMethod method, String reference) {
        return as("demo.finance", () -> paymentService.request(new PaymentRequest(
                "DEMO-" + reference, contributionId, new BigDecimal(amount), method))).payment().id();
    }

    private void payConfirmed(Long contributionId, String amount, PaymentMethod method, String reference) {
        Long paymentId = requestPayment(contributionId, amount, method, reference);
        as("demo.finance", () -> paymentService.confirm(paymentId, "DEMO-PROVIDER-" + reference));
    }

    private Long enrol(String farmer, Long offeringId) {
        return as(farmer, () -> enrolmentService.enrol(offeringId)).id();
    }

    /** The same three inspections for every offering; their weights add up to 100%. */
    private List<Long> inspections(String officer, Long offeringId) {
        return List.of(
                inspection(officer, offeringId, "Field preparation", "10", "30"),
                inspection(officer, offeringId, "Crop condition", "20", "45"),
                inspection(officer, offeringId, "Pest and disease control", "10", "25"));
    }

    private Long inspection(String officer, Long offeringId, String name, String maxScore, String weight) {
        return as(officer, () -> inspectionService.create(offeringId,
                new InspectionRequest(name, new BigDecimal(maxScore), new BigDecimal(weight)))).id();
    }

    /** Scores for the first inspections, in order; returns the id of the farmer's result. */
    private Long scores(String officer, Long enrolmentId, List<Long> inspections, String... scores) {
        List<ScoreEntry> entries = new ArrayList<>();
        for (int i = 0; i < scores.length; i++) {
            entries.add(new ScoreEntry(inspections.get(i), new BigDecimal(scores[i])));
        }
        return as(officer, () -> resultService.enterScores(enrolmentId, entries)).id();
    }

    private void submit(Long resultId) {
        as("demo.officer", () -> resultService.submit(resultId));
    }

    // ---------- helpers ----------

    private <T> T as(String username, Supplier<T> action) {
        return as(person(username).userId(), action);
    }

    /**
     * Each step starts from what the database holds, as separate requests would: the enrolment counter, for
     * example, is changed by an UPDATE statement that objects already in memory do not see.
     */
    private <T> T as(Long userId, Supplier<T> action) {
        T result = ActingUser.call(userId, action);
        entityManager.flush();
        entityManager.clear();
        return result;
    }

    private Person person(String username) {
        AppUser user = userRepository.findByUsername(username).orElseThrow();
        return new Person(user.getId(),
                user.getFarmer() == null ? null : user.getFarmer().getId(),
                user.getDistrict() == null ? null : user.getDistrict().getId());
    }

    private Optional<Long> existingId(String jpql, String name, Long districtId) {
        var query = entityManager.createQuery(jpql, Long.class).setParameter("name", name);
        if (districtId != null) {
            query.setParameter("districtId", districtId);
        }
        return query.getResultStream().findFirst();
    }
}
