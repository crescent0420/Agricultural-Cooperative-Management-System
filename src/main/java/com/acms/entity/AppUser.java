package com.acms.entity;

import com.acms.common.BaseEntity;
import com.acms.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "app_users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)   // JPA needs an empty constructor; nobody else should use it
public class AppUser extends BaseEntity {

    @Column(name = "username", nullable = false, unique = true, length = 100)
    private String username;

    @Column(name = "email", unique = true, length = 254)
    private String email;

    /** The person's own name; null until they fill it in. For farmers see {@link #displayedName()}. */
    @Column(name = "full_name", length = 150)
    private String fullName;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 32)
    private Role role;

    @Column(name = "enabled", nullable = false)
    private boolean enabled = true;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified;

    @Column(name = "must_change_password", nullable = false)
    private boolean mustChangePassword;

    @Column(name = "password_changed_at", nullable = false)
    private Instant passwordChangedAt;

    @Column(name = "token_version", nullable = false)
    private long tokenVersion = 0L;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "district_id")
    private District district;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id")
    private Farmer farmer;

    /** Null until one is chosen. Lazy: only its id is needed to know whether there is one. */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "picture_id")
    private ProfilePicture picture;

    /**
     * A brand-new account: the email address is not verified yet, and the emailed
     * one-time password must be replaced at the first login.
     */
    public AppUser(String username, String email, String passwordHash, Role role) {
        this.username = username;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.enabled = true;
        this.emailVerified = false;
        this.mustChangePassword = true;
    }

    /** created_at and updated_at are set by BaseEntity; only the password timestamp is set here. */
    @PrePersist
    void initPasswordChangedAt() {
        Instant now = Instant.now();
        this.passwordChangedAt = now;
    }

    /** The user chose their own new password: older tokens stop working and the forced change is done. */
    public void changePasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
        this.passwordChangedAt = Instant.now();
        this.tokenVersion++;
        this.mustChangePassword = false;
    }

    /** A new one-time password was issued: older tokens stop working and it must be changed at the next login. */
    public void resetToTemporaryPassword(String passwordHash) {
        this.passwordHash = passwordHash;
        this.passwordChangedAt = Instant.now();
        this.tokenVersion++;
        this.mustChangePassword = true;
    }

    public void markEmailVerified() {
        this.emailVerified = true;
    }

    /** Tokens hold the user's id, not the username, so a session that is open stays open. */
    public void changeUsername(String username) {
        this.username = username;
    }

    /** Nobody has shown yet that they can read email at the new address. */
    public void changeEmail(String email) {
        this.email = email;
        this.emailVerified = false;
    }

    /** The user opened the link that was sent to the new address, so it is verified at the same moment. */
    public void changeToVerifiedEmail(String email) {
        this.email = email;
        this.emailVerified = true;
    }

    public void changePicture(ProfilePicture picture) {
        this.picture = picture;
    }

    public void changeFullName(String fullName) {
        this.fullName = fullName;
    }

    /** A linked farmer's name is the one in the farmer record, so that one person never has two names. */
    public String displayedName() {
        return farmer == null ? fullName : farmer.getFullName();
    }

    public void changeRole(Role role) {
        this.role = role;
    }

    public void assignDistrict(District district) {
        this.district = district;
        this.farmer = null;
    }

    public void assignFarmer(Farmer farmer) {
        this.farmer = farmer;
        this.district = null;
    }

    public void clearScope() {
        this.district = null;
        this.farmer = null;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}
