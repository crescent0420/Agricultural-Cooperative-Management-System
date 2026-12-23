package com.acms.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** A user wants another email address. The password shows that it is really them, not someone at their computer. */
public record ChangeEmailRequest(
        @NotBlank(message = "email is required")
        @Email(message = "email must be a valid email address")
        @Size(max = 254, message = "email is too long")
        String newEmail,

        @NotBlank String currentPassword) {
}
