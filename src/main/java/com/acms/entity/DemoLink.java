package com.acms.entity;

import com.acms.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** A link that opens the demo for whoever has it. Only the SHA-256 hash of the link's token is stored. */
@Entity
@Table(name = "demo_links")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DemoLink extends BaseEntity {

    /** Who or what the link is for, e.g. "Interview at the bank". */
    @Column(name = "label", nullable = false, updatable = false, length = 100)
    private String label;

    @Column(name = "token_hash", nullable = false, updatable = false, length = 64)
    private String tokenHash;

    @Column(name = "expires_at", nullable = false, updatable = false)
    private Instant expiresAt;

    @Column(name = "turned_off_at")
    private Instant turnedOffAt;

    /** Counted in the database (DemoLinkRepository.countOpening), so two visitors at once both count. */
    @Column(name = "times_opened", nullable = false, insertable = false, updatable = false)
    private int timesOpened;

    @Column(name = "last_opened_at", insertable = false, updatable = false)
    private Instant lastOpenedAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by", nullable = false, updatable = false)
    private AppUser createdBy;

    public DemoLink(String label, String tokenHash, Instant expiresAt, AppUser createdBy) {
        this.label = label;
        this.tokenHash = tokenHash;
        this.expiresAt = expiresAt;
        this.createdBy = createdBy;
    }

    public boolean isUsable(Instant now) {
        return turnedOffAt == null && now.isBefore(expiresAt);
    }

    public void turnOff(Instant now) {
        this.turnedOffAt = now;
    }
}
