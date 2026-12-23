package com.acms.mail;

/** A user asked to change their email address: send the confirmation link to the new one. */
public record EmailChangeRequestedEvent(String username, String newEmail, String verificationToken, String language) {

    /** Overridden so the token can never end up in a log by accident. */
    @Override
    public String toString() {
        return "EmailChangeRequestedEvent[username=" + username + "]";
    }
}
