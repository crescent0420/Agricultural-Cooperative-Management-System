package com.acms.mail;

/** The email address was changed: tell the OLD address, in case it was not the owner of the account who did it. */
public record EmailChangedEvent(String username, String oldEmail, String language) {
}
