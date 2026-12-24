package com.acms.dto;

import com.acms.entity.RoleRequest;
import com.acms.enums.Role;
import com.acms.enums.RoleRequestStatus;
import java.time.Instant;

/** decidedBy is only filled in for administrators. */
public record RoleRequestResponse(
        Long id,
        Long userId,
        String username,
        String fullName,
        Role previousRole,
        Role requestedRole,
        Long districtId,
        String districtName,
        String reason,
        RoleRequestStatus status,
        String denialReason,
        String decidedBy,
        Instant decidedAt,
        Instant createdAt) {

    public static RoleRequestResponse forAdministrators(RoleRequest request) {
        return from(request, request.getDecidedBy() == null ? null : request.getDecidedBy().getUsername());
    }

    public static RoleRequestResponse forTheUser(RoleRequest request) {
        return from(request, null);
    }

    private static RoleRequestResponse from(RoleRequest request, String decidedBy) {
        return new RoleRequestResponse(
                request.getId(),
                request.getUser().getId(),
                request.getUser().getUsername(),
                request.getUser().displayedName(),
                request.getPreviousRole(),
                request.getRequestedRole(),
                request.getDistrict() == null ? null : request.getDistrict().getId(),
                request.getDistrict() == null ? null : request.getDistrict().getName(),
                request.getReason(),
                request.getStatus(),
                request.getDenialReason(),
                decidedBy,
                request.getDecidedAt(),
                request.getCreatedAt());
    }
}
