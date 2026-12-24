package com.acms.dto;

import com.acms.enums.Role;
import jakarta.validation.constraints.NotNull;

/** POST /api/auth/demo: the role a visitor wants to look around as. */
public record DemoLoginRequest(@NotNull(message = "role is required") Role role) {
}
