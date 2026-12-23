package com.acms.config;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.boot.validation.autoconfigure.ValidationConfigurationCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * "Today" is always today in Kigali, whatever time zone the server uses. Docker containers run in UTC, where
 * the date changes two hours later: without this, a season would still count as open until 2 a.m. in Rwanda.
 *
 * Only DATES need this. Moments (createdAt, token expiry...) are Instants: the same everywhere.
 * Always write LocalDate.now(clock), never LocalDate.now(); KigaliTimeTest checks it.
 */
@Configuration
public class TimeConfig {

    public static final ZoneId KIGALI = ZoneId.of("Africa/Kigali");

    @Bean
    public Clock clock() {
        return Clock.system(KIGALI);
    }

    /** @PastOrPresent and similar annotations on dates use the same clock. */
    @Bean
    public ValidationConfigurationCustomizer validationClock(Clock clock) {
        return configuration -> configuration.clockProvider(() -> clock);
    }
}
