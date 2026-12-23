package com.acms.security;

import com.acms.exception.BadRequestException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** What every password chosen by a user must satisfy, however it is set (changed or reset). */
public final class PasswordRules {

    public static final int MIN_LENGTH = 12;
    /** BCrypt cannot use more than 72 bytes, and the login form accepts no more than 72 characters. */
    public static final int MAX_LENGTH = 72;

    private PasswordRules() {
    }

    public static void check(String username, String password) {
        if (password == null || password.isBlank()
                || password.length() < MIN_LENGTH || password.length() > MAX_LENGTH) {
            throw new BadRequestException("Password must contain 12 to 72 characters.");
        }
        // Letters such as é take 2 bytes, emoji take 4.
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_LENGTH) {
            throw new BadRequestException("Password is too long. Use fewer accented letters or symbols.");
        }
        if (password.toLowerCase(Locale.ROOT).contains(username.toLowerCase(Locale.ROOT))) {
            throw new BadRequestException("Password must not contain the username.");
        }
    }
}
