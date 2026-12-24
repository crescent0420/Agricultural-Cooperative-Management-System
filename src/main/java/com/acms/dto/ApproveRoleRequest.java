package com.acms.dto;

/** What the approved role is attached to, by the same rules as ChangeRoleRequest. The role itself cannot be changed. */
public record ApproveRoleRequest(Long districtId, Long farmerId) {
}
