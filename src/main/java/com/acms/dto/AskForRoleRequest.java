package com.acms.dto;

import com.acms.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** A user asks for another role; the district only for Field Officers and District Agronomists. */
public record AskForRoleRequest(
        @NotNull(message = "role is required")
        Role role,

        Long districtId,

        @NotBlank(message = "reason is required")
        @Size(max = 500, message = "reason must be at most 500 characters")
        String reason) {
}
