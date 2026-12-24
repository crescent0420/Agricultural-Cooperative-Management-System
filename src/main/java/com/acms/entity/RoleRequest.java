package com.acms.entity;

import com.acms.common.BaseEntity;
import com.acms.enums.Role;
import com.acms.enums.RoleRequestStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** A user asks for another role. PENDING until an administrator decides or the user cancels. */
@Entity
@Table(name = "role_requests")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RoleRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    /** The role at the moment of asking, so that the history still reads right after an approval. */
    @Enumerated(EnumType.STRING)
    @Column(name = "previous_role", nullable = false, length = 32)
    private Role previousRole;

    @Enumerated(EnumType.STRING)
    @Column(name = "requested_role", nullable = false, length = 32)
    private Role requestedRole;

    /** Only for the roles that work in one district. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "district_id")
    private District district;

    @Column(name = "reason", nullable = false, length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private RoleRequestStatus status = RoleRequestStatus.PENDING;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "decided_by")
    private AppUser decidedBy;

    @Column(name = "decided_at")
    private Instant decidedAt;

    @Column(name = "denial_reason", length = 500)
    private String denialReason;

    /** Two decisions at the same moment: the second one is refused (409). */
    @Version
    @Column(name = "version", nullable = false)
    private long version;

    public RoleRequest(AppUser user, Role requestedRole, District district, String reason) {
        this.user = user;
        this.previousRole = user.getRole();
        this.requestedRole = requestedRole;
        this.district = district;
        this.reason = reason;
    }

    public boolean isPending() {
        return status == RoleRequestStatus.PENDING;
    }

    /** The administrator may have chosen another district than the one asked for. */
    public void approve(AppUser administrator, District assignedDistrict) {
        decide(RoleRequestStatus.APPROVED, administrator);
        this.district = assignedDistrict;
    }

    public void deny(AppUser administrator, String denialReason) {
        decide(RoleRequestStatus.DENIED, administrator);
        this.denialReason = denialReason;
    }

    public void cancel() {
        this.status = RoleRequestStatus.CANCELLED;
    }

    private void decide(RoleRequestStatus decision, AppUser administrator) {
        this.status = decision;
        this.decidedBy = administrator;
        this.decidedAt = Instant.now();
    }
}
