package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.catchThrowableOfType;

import com.acms.exception.TooManyRequestsException;
import com.acms.security.LoginAttemptLimiter;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.stream.IntStream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** (unit) The counting rules of the login limit, with a clock that the test moves by hand. */
class LoginAttemptLimiterTest {

    private static final String HOME = "10.0.0.1";
    private static final String STRANGER = "10.0.0.2";

    private final MovableClock clock = new MovableClock();
    private final LoginAttemptLimiter limiter = new LoginAttemptLimiter(clock);

    @Test
    @DisplayName("The 5th attempt is announced as the last one, the 6th is refused with the time left")
    void fiveAttemptsPerAddress() {
        for (int i = 1; i <= 4; i++) {
            assertThat(limiter.startAttempt("aline", HOME)).isFalse();
        }
        assertThat(limiter.startAttempt("aline", HOME)).isTrue();

        clock.move(Duration.ofMinutes(5));
        TooManyRequestsException refused = catchThrowableOfType(TooManyRequestsException.class,
                () -> limiter.startAttempt("aline", HOME));
        assertThat(refused.getRetryAfterSeconds()).isEqualTo(600);
        assertThat(refused).hasMessageContaining("Try again in 10 minutes");
    }

    @Test
    @DisplayName("The block ends after 15 minutes; attempts made while blocked do not make it longer")
    void theBlockEnds() {
        attempts(5, "aline", HOME);
        clock.move(Duration.ofMinutes(14));
        assertBlocked("aline", HOME);
        clock.move(Duration.ofMinutes(1));
        assertThat(limiter.startAttempt("aline", HOME)).isFalse();
    }

    @Test
    @DisplayName("A stranger blocks only their own address; other addresses and other usernames still work")
    void theRealUserIsNotLockedOut() {
        attempts(5, "aline", STRANGER);
        IntStream.range(0, 50).forEach(i -> assertBlocked("aline", STRANGER));   // refused ones cost nobody anything
        limiter.startAttempt("aline", HOME);
        limiter.startAttempt("jean", STRANGER);
    }

    @Test
    @DisplayName("20 attempts from many addresses block the username everywhere")
    void manyAddresses() {
        for (int i = 0; i < 20; i++) {
            limiter.startAttempt("aline", "10.0.1." + i);
        }
        assertBlocked("aline", HOME);
    }

    @Test
    @DisplayName("A correct password starts the count again; a password reset unblocks every address")
    void startingAgain() {
        attempts(4, "aline", HOME);
        limiter.passwordWasCorrect("aline", HOME);
        attempts(5, "aline", HOME);
        assertBlocked("aline", HOME);

        limiter.forget("aline");
        limiter.startAttempt("aline", HOME);
    }

    private void attempts(int times, String username, String address) {
        for (int i = 0; i < times; i++) {
            limiter.startAttempt(username, address);
        }
    }

    private void assertBlocked(String username, String address) {
        assertThatThrownBy(() -> limiter.startAttempt(username, address)).isInstanceOf(TooManyRequestsException.class);
    }

    private static final class MovableClock extends Clock {
        private Instant now = Instant.parse("2026-01-01T08:00:00Z");

        void move(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException();
        }
    }
}
