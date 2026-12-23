package com.acms.common;

import static org.assertj.core.api.Assertions.assertThat;

import com.acms.config.TimeConfig;
import com.acms.dto.FarmerTrainingRequest;
import com.acms.support.IntegrationTestBase;
import jakarta.validation.Validator;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/** "Today" is today in Kigali, not in the time zone of the server. */
class KigaliTimeTest extends IntegrationTestBase {

    @Autowired private Clock clock;
    @Autowired private Validator validator;

    @Test
    @DisplayName("At 22:30 UTC it is already tomorrow in Kigali, and the application's clock knows it")
    void theClockIsInKigali() {
        assertThat(clock.getZone()).isEqualTo(TimeConfig.KIGALI);
        Clock lateEvening = Clock.fixed(Instant.parse("2026-03-01T22:30:00Z"), clock.getZone());
        assertThat(LocalDate.now(lateEvening)).isEqualTo(LocalDate.of(2026, 3, 2));
    }

    @Test
    @DisplayName("\"Not in the future\" checks on dates use Kigali time too")
    void validationUsesKigaliTime() {
        LocalDate today = LocalDate.now(clock);
        assertThat(validator.validate(new FarmerTrainingRequest(1L, today))).isEmpty();
        assertThat(validator.validate(new FarmerTrainingRequest(1L, today.plusDays(1)))).hasSize(1);
    }

    @Test
    @DisplayName("No code asks for today's date without the clock")
    void nobodyUsesTheServerTimeZone() throws IOException {
        try (Stream<Path> files = Files.walk(Path.of("src", "main", "java"))) {
            List<Path> wrong = files.filter(file -> file.toString().endsWith(".java"))
                    .filter(file -> !file.endsWith("TimeConfig.java"))   // its comment explains the rule
                    .filter(KigaliTimeTest::usesServerTimeZone)
                    .toList();
            assertThat(wrong).as("use LocalDate.now(clock)").isEmpty();
        }
    }

    private static boolean usesServerTimeZone(Path file) {
        try {
            String code = Files.readString(file);
            return code.contains("LocalDate.now()") || code.contains("LocalDateTime.now()");
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
