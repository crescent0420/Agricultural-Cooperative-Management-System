package com.acms.security;

import com.acms.exception.TooManyRequestsException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Stops password guessing. For each username, wrong passwords are counted twice:
 *  - from one internet address: after 5, that address must wait;
 *  - from all addresses together: after 20, everyone must wait (someone guessing from many computers).
 * The first limit is the low one, so a stranger who types a wrong password 5 times blocks only themselves,
 * not the real user on another connection.
 *
 * The wait ends 15 minutes after the last counted attempt. Attempts refused during the wait do not make it longer.
 * Usernames that do not exist are counted in the same way, so the answer does not show which ones are real.
 *
 * The counts are kept in memory: a restart forgets them, and two servers would each count on their own.
 * That fits this system, which runs on one server; with more, they would move to a shared store.
 */
@Component
@RequiredArgsConstructor
public class LoginAttemptLimiter {

    public static final int MAX_PER_ADDRESS = 5;
    public static final int MAX_PER_USERNAME = 20;
    public static final Duration BLOCK_TIME = Duration.ofMinutes(15);
    private static final int CLEAN_UP_ABOVE = 10_000;

    /** address is null for the count of all addresses together. */
    private record Key(String username, String address) {
    }

    private record Attempts(int count, Instant last) {
    }

    private final ConcurrentMap<Key, Attempts> attempts = new ConcurrentHashMap<>();
    private final Clock clock;

    /**
     * Counts this attempt, or refuses it with 429 when a limit is already reached.
     *
     * @return true when this was the last attempt allowed: if it is wrong too, the next one is refused
     */
    public boolean startAttempt(String username, String address) {
        Instant now = clock.instant();
        if (attempts.size() > CLEAN_UP_ABOVE) {
            attempts.values().removeIf(entry -> isOver(entry, now));
        }
        // The address first: an address that is already blocked must not use up the attempts of everyone else.
        boolean lastForAddress = count(new Key(username, address), MAX_PER_ADDRESS, now);
        boolean lastForUsername = count(new Key(username, null), MAX_PER_USERNAME, now);
        return lastForAddress || lastForUsername;
    }

    /** The password was right: start again from zero. */
    public void passwordWasCorrect(String username, String address) {
        attempts.remove(new Key(username, address));
        attempts.remove(new Key(username, null));
    }

    /** The password was reset: nobody is blocked for this username any more. */
    public void forget(String username) {
        attempts.keySet().removeIf(key -> key.username().equals(username));
    }

    private boolean count(Key key, int max, Instant now) {
        // compute() is atomic: requests for the same key wait for each other, so no attempt is lost.
        Attempts updated = attempts.compute(key, (k, old) -> {
            if (old == null || isOver(old, now)) {
                return new Attempts(1, now);
            }
            if (old.count() >= max) {
                throw tooMany(old, now);
            }
            return new Attempts(old.count() + 1, now);
        });
        return updated.count() == max;
    }

    private static boolean isOver(Attempts entry, Instant now) {
        return !now.isBefore(entry.last().plus(BLOCK_TIME));
    }

    private static TooManyRequestsException tooMany(Attempts entry, Instant now) {
        long seconds = Math.max(1, Duration.between(now, entry.last().plus(BLOCK_TIME)).toSeconds());
        long minutes = (seconds + 59) / 60;
        return new TooManyRequestsException(seconds, minutes == 1
                ? "Too many wrong passwords. Try again in 1 minute, or reset your password."
                : "Too many wrong passwords. Try again in {0} minutes, or reset your password.", minutes);
    }
}
