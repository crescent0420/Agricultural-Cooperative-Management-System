package com.acms.dto;

import com.acms.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** POST /api/auth/demo: the token from the demo link, and the role the visitor wants to look around as. */
public record DemoLoginRequest(
        @NotBlank(message = "token is required") String token,
        @NotNull(message = "role is required") Role role) {
}
