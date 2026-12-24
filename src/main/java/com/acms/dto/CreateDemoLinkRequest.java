package com.acms.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** POST /api/demo-links. label: who or what the link is for; days: how long it works. */
public record CreateDemoLinkRequest(
        @NotBlank(message = "Say who the link is for")
        @Size(max = 100, message = "At most 100 characters") String label,
        @NotNull(message = "Choose how long the link works")
        @Min(value = 1, message = "A link works for 1 to 30 days")
        @Max(value = 30, message = "A link works for 1 to 30 days") Integer days) {
}
