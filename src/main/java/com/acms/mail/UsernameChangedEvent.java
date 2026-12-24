package com.acms.mail;

/** A user changed their own username, which they need for the next login. */
public record UsernameChangedEvent(String username, String email, String language) {
}
