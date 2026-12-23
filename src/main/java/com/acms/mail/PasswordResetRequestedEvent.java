package com.acms.mail;

/**
 * Published when a user asked for a "forgot password" link.
 * The token exists in plain form ONLY in this object in memory and in the email; the database keeps its hash.
 */
public record PasswordResetRequestedEvent(String username, String email, String resetToken, long validMinutes,
                                          String language) {

    /** Overridden so the token can never end up in a log by accident. */
    @Override
    public String toString() {
        return "PasswordResetRequestedEvent[username=" + username + "]";
    }
}
