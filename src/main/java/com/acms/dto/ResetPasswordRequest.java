package com.acms.dto;

import com.acms.security.PasswordRules;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** @param token the value after "token=" in the emailed link */
public record ResetPasswordRequest(
        @NotBlank(message = "token is required")
        String token,

        @NotBlank(message = "newPassword is required")
        @Size(min = PasswordRules.MIN_LENGTH, max = PasswordRules.MAX_LENGTH,
                message = "newPassword must contain 12 to 128 characters")
        String newPassword) {
}
