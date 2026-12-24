package com.acms.service;

import com.acms.common.BaseService;
import com.acms.common.MessageResponse;
import com.acms.common.Messages;
import com.acms.common.PagedResponse;
import com.acms.common.Paging;
import com.acms.dto.ChangePasswordRequest;
import com.acms.dto.ChangeRoleRequest;
import com.acms.dto.ChangeUsernameRequest;
import com.acms.dto.CreateUserRequest;
import com.acms.dto.CurrentUserResponse;
import com.acms.dto.UpdateAccountRequest;
import com.acms.dto.UpdateUserRequest;
import com.acms.dto.UserResponse;
import com.acms.entity.AppUser;
import com.acms.entity.District;
import com.acms.entity.Farmer;
import com.acms.enums.AuditEventType;
import com.acms.enums.Role;
import com.acms.exception.BadRequestException;
import com.acms.exception.BusinessRuleException;
import com.acms.exception.ConflictException;
import com.acms.exception.ResourceNotFoundException;
import com.acms.mail.UsernameChangedEvent;
import com.acms.repository.AppUserRepository;
import com.acms.repository.DistrictRepository;
import com.acms.repository.FarmerRepository;
import com.acms.security.PasswordRules;
import com.acms.security.PermissionMatrix;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService extends BaseService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "username", "role", "createdAt");

    private final AppUserRepository appUserRepository;
    private final DistrictRepository districtRepository;
    private final FarmerRepository farmerRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final AccountOnboardingService onboardingService;
    private final ApplicationEventPublisher eventPublisher;

    /** A role's district or farmer link. FARMER accounts may have no farmer yet (linked later). */
    private record Scope(District district, Farmer farmer) {
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request, Long actorUserId) {
        String username = request.username();
        String email = AccountOnboardingService.normaliseEmail(request.email());
        if (appUserRepository.existsByUsername(username)) {
            throw ConflictException.onField("username", "Username is already in use.");
        }
        if (appUserRepository.existsByEmail(email)) {
            throw ConflictException.onField("email", "Email address is already in use.");
        }

        Scope scope = resolveScope(request.role(), request.districtId(), request.farmerId(), null);
        AppUser saved = onboardingService.createAccount(
                username, email, request.role(), scope.district(), scope.farmer(), false);

        AppUser actor = findUser(actorUserId);
        auditLogService.recordInCurrentTransaction(AuditEventType.USER_CREATED, true,
                actor.getId(), actor.getUsername(), "USER", saved.getId(),
                "Account created with role " + saved.getRole() + "; one-time password emailed", null);
        return toResponse(saved);
    }

    /**
     * Admin: correct a username or email address. A new email address must be confirmed before the next login, so
     * administrators cannot change their own: one typing mistake would lock the only administrator out.
     */
    @Transactional
    public UserResponse updateDetails(Long targetUserId, UpdateUserRequest request, Long actorUserId) {
        AppUser user = findUser(targetUserId);
        String previousUsername = user.getUsername();
        String email = AccountOnboardingService.normaliseEmail(request.email());
        boolean usernameChanges = !request.username().equals(previousUsername);
        boolean emailChanges = !email.equals(user.getEmail());
        if (!usernameChanges && !emailChanges) {
            return toResponse(user);
        }
        if (emailChanges && targetUserId.equals(actorUserId)) {
            throw ConflictException.onField("email",
                    "Change your own email address in Profile settings.");
        }
        if (usernameChanges && appUserRepository.existsByUsername(request.username())) {
            throw ConflictException.onField("username", "Username is already in use.");
        }
        if (emailChanges && appUserRepository.existsByEmail(email)) {
            throw ConflictException.onField("email", "Email address is already in use.");
        }

        user.changeUsername(request.username());
        if (emailChanges) {
            user.changeEmail(email);
        }
        AppUser saved = appUserRepository.saveAndFlush(user);   // flush now so a constraint error appears here
        onboardingService.announceNewDetails(saved, emailChanges);

        AppUser actor = findUser(actorUserId);
        String change = usernameChanges
                ? "Username changed from " + previousUsername + " to " + saved.getUsername()
                        + (emailChanges ? "; email address changed" : "")
                : "Email address changed";
        auditLogService.recordInCurrentTransaction(AuditEventType.USER_DETAILS_CHANGED, true,
                actor.getId(), actor.getUsername(), "USER", saved.getId(), change, null);
        return toResponse(saved);
    }

    @Transactional
    public UserResponse changeRole(Long targetUserId, ChangeRoleRequest request, Long actorUserId) {
        if (targetUserId.equals(actorUserId)) {
            throw new ConflictException("You cannot change your own role.");
        }
        AppUser user = findUser(targetUserId);
        Scope scope = resolveScope(request.role(), request.districtId(), request.farmerId(), user.getId());

        Role previousRole = user.getRole();
        user.changeRole(request.role());
        applyScope(user, scope);
        AppUser saved = appUserRepository.saveAndFlush(user);   // flush now so a constraint error appears here

        AppUser actor = findUser(actorUserId);
        auditLogService.recordInCurrentTransaction(AuditEventType.USER_ROLE_CHANGED, true,
                actor.getId(), actor.getUsername(), "USER", saved.getId(),
                "Role changed from " + previousRole + " to " + saved.getRole(), null);
        return toResponse(saved);
    }

    @Transactional
    public UserResponse setEnabled(Long targetUserId, boolean enabled, Long actorUserId) {
        if (!enabled && targetUserId.equals(actorUserId)) {
            throw new ConflictException("You cannot disable your own account.");
        }
        AppUser user = findUser(targetUserId);
        user.setEnabled(enabled);
        AppUser saved = appUserRepository.save(user);

        AppUser actor = findUser(actorUserId);
        auditLogService.recordInCurrentTransaction(
                enabled ? AuditEventType.USER_ENABLED : AuditEventType.USER_DISABLED, true,
                actor.getId(), actor.getUsername(), "USER", saved.getId(),
                enabled ? "User account enabled" : "User account disabled", null);
        return toResponse(saved);
    }

    /** Admin: email the user a new one-time password (for a lost email or a forgotten password). */
    @Transactional
    public MessageResponse resetPassword(Long targetUserId, Long actorUserId) {
        AppUser user = findUser(targetUserId);
        if (user.getEmail() == null) {
            throw new BusinessRuleException(
                    "This account has no email address, so a one-time password cannot be sent.");
        }
        if (!user.isEnabled()) {
            throw new BusinessRuleException("Enable the account before resetting its password.");
        }
        onboardingService.reissueCredentials(user);

        AppUser actor = findUser(actorUserId);
        auditLogService.recordInCurrentTransaction(AuditEventType.PASSWORD_RESET, true,
                actor.getId(), actor.getUsername(), "USER", user.getId(),
                "New one-time password emailed", null);
        return new MessageResponse("A new one-time password has been emailed to the user.");
    }

    @Transactional
    public void changePassword(Long actorUserId, ChangePasswordRequest request) {
        AppUser user = findUser(actorUserId);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            auditLogService.record(AuditEventType.PASSWORD_CHANGE_FAILED, false,
                    user.getId(), user.getUsername(), "USER", user.getId(),
                    "Current password verification failed", null);
            // 400, not 401: the user IS logged in; only the value they typed is wrong.
            throw new BadRequestException("Current password is incorrect.");
        }

        PasswordRules.check(user.getUsername(), request.newPassword());
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must differ from the current password.");
        }

        // Also clears "must change password" and increases the token version: the current token stops working.
        user.changePasswordHash(passwordEncoder.encode(request.newPassword()));
        appUserRepository.save(user);

        auditLogService.recordInCurrentTransaction(AuditEventType.PASSWORD_CHANGED, true,
                user.getId(), user.getUsername(), "USER", user.getId(),
                "Password changed successfully", null);
    }

    /** Users change their own username. The access token holds the user's id, so the open session goes on. */
    @Transactional
    public CurrentUserResponse changeOwnUsername(Long actorUserId, ChangeUsernameRequest request) {
        AppUser user = findUser(actorUserId);
        if (user.isMustChangePassword()) {
            throw new AccessDeniedException("The one-time password must be replaced first.");
        }
        String previousUsername = user.getUsername();
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            auditLogService.record(AuditEventType.USERNAME_CHANGE_FAILED, false,
                    actorUserId, previousUsername, "USER", actorUserId, "Current password verification failed", null);
            throw new BadRequestException("Current password is incorrect.");
        }
        if (request.username().equals(previousUsername)) {
            throw ConflictException.onField("username", "This is already your username.");
        }
        if (appUserRepository.existsByUsername(request.username())) {
            throw ConflictException.onField("username", "Username is already in use.");
        }
        // The rule of PasswordRules, from the other side.
        if (request.currentPassword().toLowerCase(Locale.ROOT).contains(request.username())) {
            throw new BadRequestException("Your password contains this username. Choose another username.");
        }

        user.changeUsername(request.username());
        AppUser saved = appUserRepository.saveAndFlush(user);   // flush now so a constraint error appears here
        auditLogService.recordInCurrentTransaction(AuditEventType.USERNAME_CHANGED, true,
                actorUserId, saved.getUsername(), "USER", actorUserId,
                "Username changed from " + previousUsername + " to " + saved.getUsername(), null);
        if (saved.getEmail() != null && saved.isEmailVerified()) {
            eventPublisher.publishEvent(new UsernameChangedEvent(
                    saved.getUsername(), saved.getEmail(), Messages.currentLanguage()));
        }
        return toCurrentUser(saved);
    }

    /** The user's own profile settings. The role is changed by an administrator (RoleRequestService). */
    @Transactional
    public CurrentUserResponse updateOwnAccount(Long actorUserId, UpdateAccountRequest request) {
        AppUser user = findUser(actorUserId);
        if (user.isMustChangePassword()) {
            throw new AccessDeniedException("The one-time password must be replaced first.");
        }
        if (user.getFarmer() != null) {
            throw new BusinessRuleException(
                    "Your name comes from your farmer record. Ask the Union Registrar to correct it.");
        }
        String fullName = request.fullName() == null || request.fullName().isBlank()
                ? null : request.fullName().strip();
        user.changeFullName(fullName);
        appUserRepository.save(user);
        auditLogService.recordInCurrentTransaction(AuditEventType.PROFILE_UPDATED, true,
                user.getId(), user.getUsername(), "USER", user.getId(), "Full name changed", null);
        return toCurrentUser(user);
    }

    @Transactional(readOnly = true)
    public CurrentUserResponse getCurrentUser(Long userId) {
        return toCurrentUser(findUser(userId));
    }

    private static CurrentUserResponse toCurrentUser(AppUser user) {
        return new CurrentUserResponse(
                user.getId(),
                user.getUsername(),
                user.displayedName(),
                user.getEmail(),
                user.getRole(),
                user.isEmailVerified(),
                user.isMustChangePassword(),
                user.getDistrict() == null ? null : user.getDistrict().getId(),
                user.getFarmer() == null ? null : user.getFarmer().getId(),
                user.getPicture() == null ? null : user.getPicture().getId(),
                user.isMustChangePassword() ? List.of() : PermissionMatrix.permissionsOf(user.getRole()),
                false);
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserResponse> findAll(int page, int size, String sortBy, String direction) {
        Pageable pageable = Paging.of(page, size, sortBy, direction, SORTABLE_FIELDS);
        return PagedResponse.from(appUserRepository.findAll(pageable).map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long userId) {
        return toResponse(findUser(userId));
    }

    /**
     * Field Officers and District Agronomists need a district; a FARMER may be linked to one farmer
     * record (or none yet); every other role has neither. The database enforces the same rule.
     */
    private Scope resolveScope(Role role, Long districtId, Long farmerId, Long currentUserId) {
        return switch (role) {
            case FIELD_OFFICER, DISTRICT_AGRONOMIST -> {
                if (districtId == null || farmerId != null) {
                    throw new BadRequestException("This role requires a district and no farmer assignment.");
                }
                District district = districtRepository.findById(districtId)
                        .orElseThrow(() -> new ResourceNotFoundException("District not found."));
                yield new Scope(district, null);
            }
            case FARMER -> {
                if (districtId != null) {
                    throw new BadRequestException("FARMER role must not have a district assignment.");
                }
                if (farmerId == null) {
                    yield new Scope(null, null);   // linked to a farmer record later by the administrator
                }
                Farmer farmer = farmerRepository.findById(farmerId)
                        .orElseThrow(() -> new ResourceNotFoundException("Farmer not found."));
                appUserRepository.findByFarmerId(farmer.getId())
                        .filter(existing -> !existing.getId().equals(currentUserId))
                        .ifPresent(existing -> {
                            throw ConflictException.onField("farmerId", "This farmer already has a login account.");
                        });
                yield new Scope(null, farmer);
            }
            default -> {
                if (districtId != null || farmerId != null) {
                    throw new BadRequestException("This role must not have a district or farmer assignment.");
                }
                yield new Scope(null, null);
            }
        };
    }

    private void applyScope(AppUser user, Scope scope) {
        if (scope.district() != null) {
            user.assignDistrict(scope.district());
        } else if (scope.farmer() != null) {
            user.assignFarmer(scope.farmer());
        } else {
            user.clearScope();
        }
    }

    private AppUser findUser(Long userId) {
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private UserResponse toResponse(AppUser user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                user.isEnabled(),
                user.isEmailVerified(),
                user.isMustChangePassword(),
                user.getDistrict() == null ? null : user.getDistrict().getId(),
                user.getFarmer() == null ? null : user.getFarmer().getId(),
                user.getPicture() == null ? null : user.getPicture().getId(),
                user.getCreatedAt(),
                user.getUpdatedAt());
    }
}
