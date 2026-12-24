package com.acms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Users change their own username. Same rules as CreateUserRequest. */
public record ChangeUsernameRequest(
        @NotBlank(message = "username is required")
        @Pattern(regexp = "[a-z0-9._-]{3,50}",
                message = "username must be 3 to 50 characters: lowercase letters, digits, dot, underscore or hyphen")
        String username,

        @NotBlank String currentPassword) {
}
