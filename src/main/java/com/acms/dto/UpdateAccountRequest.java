package com.acms.dto;

import jakarta.validation.constraints.Size;

/** What users may change about their own account. An empty name removes it: the username is shown instead. */
public record UpdateAccountRequest(
        @Size(max = 150, message = "fullName must be at most 150 characters")
        String fullName) {
}
