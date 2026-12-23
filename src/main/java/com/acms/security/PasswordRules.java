package com.acms.security;

import com.acms.exception.BadRequestException;
import java.util.Locale;

/** What every password chosen by a user must satisfy, however it is set (changed or reset). */
public final class PasswordRules {

    public static final int MIN_LENGTH = 12;
    public static final int MAX_LENGTH = 128;

    private PasswordRules() {
    }

    public static void check(String username, String password) {
        if (password == null || password.isBlank()
                || password.length() < MIN_LENGTH || password.length() > MAX_LENGTH) {
            throw new BadRequestException("Password must contain 12 to 128 characters.");
        }
        if (password.toLowerCase(Locale.ROOT).contains(username.toLowerCase(Locale.ROOT))) {
            throw new BadRequestException("Password must not contain the username.");
        }
    }
}
