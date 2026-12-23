package com.acms.mail;

/**
 * An administrator corrected a username or email address: tell the user, at the address the account has now.
 * verificationToken is null when the email address stayed the same.
 */
public record AccountDetailsChangedEvent(String username, String email, String verificationToken, String language) {

    /** Overridden so the token can never end up in a log by accident. */
    @Override
    public String toString() {
        return "AccountDetailsChangedEvent[username=" + username + "]";
    }
}
