package com.acms.mail;

import com.acms.enums.Role;

/** An administrator decided about a role request. denialReason is null when it was approved. */
public record RoleRequestDecidedEvent(String username, String email, Role role, String denialReason, String language) {
}
