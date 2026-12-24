package com.acms.service;

import com.acms.common.BaseService;
import com.acms.common.Messages;
import com.acms.common.PagedResponse;
import com.acms.common.Paging;
import com.acms.dto.ApproveRoleRequest;
import com.acms.dto.AskForRoleRequest;
import com.acms.dto.ChangeRoleRequest;
import com.acms.dto.DenyRoleRequest;
import com.acms.dto.RoleRequestResponse;
import com.acms.entity.AppUser;
import com.acms.entity.District;
import com.acms.entity.RoleRequest;
import com.acms.enums.AuditEventType;
import com.acms.enums.Role;
import com.acms.enums.RoleRequestStatus;
import com.acms.exception.BadRequestException;
import com.acms.exception.ConflictException;
import com.acms.exception.ResourceNotFoundException;
import com.acms.mail.RoleRequestDecidedEvent;
import com.acms.repository.AppUserRepository;
import com.acms.repository.DistrictRepository;
import com.acms.repository.RoleRequestRepository;
import java.util.Objects;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** A user asks for another role, and an administrator approves, or denies with a reason. */
@Service
@RequiredArgsConstructor
public class RoleRequestService extends BaseService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "createdAt");

    private final RoleRequestRepository roleRequestRepository;
    private final AppUserRepository appUserRepository;
    private final DistrictRepository districtRepository;
    private final UserService userService;
    private final AuditLogService auditLogService;
    private final ApplicationEventPublisher eventPublisher;

    // ---- The user ----

    /** The user's newest request, or null when they never asked. */
    @Transactional(readOnly = true)
    public RoleRequestResponse latestOf(Long userId) {
        return roleRequestRepository.findFirstByUserIdOrderByIdDesc(userId)
                .map(RoleRequestResponse::forTheUser)
                .orElse(null);
    }

    @Transactional
    public RoleRequestResponse ask(Long userId, AskForRoleRequest request) {
        // Locks the account row, so two requests at the same moment cannot both find "none waiting".
        AppUser user = appUserRepository.findAndLockById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.isMustChangePassword()) {
            throw new AccessDeniedException("The one-time password must be replaced first.");
        }
        if (roleRequestRepository.findByUserIdAndStatus(userId, RoleRequestStatus.PENDING).isPresent()) {
            throw new ConflictException("You already have a request that waits for an administrator.");
        }
        District district = districtFor(request);
        Long currentDistrictId = user.getDistrict() == null ? null : user.getDistrict().getId();
        if (request.role() == user.getRole() && Objects.equals(request.districtId(), currentDistrictId)) {
            throw ConflictException.onField("role", "You already have this role.");
        }

        RoleRequest saved = roleRequestRepository.saveAndFlush(
                new RoleRequest(user, request.role(), district, request.reason().strip()));
        auditLogService.recordInCurrentTransaction(AuditEventType.ROLE_REQUESTED, true,
                userId, user.getUsername(), "USER", userId,
                "Asked to change from " + user.getRole() + " to " + request.role(), null);
        return RoleRequestResponse.forTheUser(saved);
    }

    @Transactional
    public RoleRequestResponse cancel(Long userId) {
        RoleRequest request = roleRequestRepository.findByUserIdAndStatus(userId, RoleRequestStatus.PENDING)
                .orElseThrow(() -> new ResourceNotFoundException("You have no request that waits for an administrator."));
        request.cancel();
        AppUser user = request.getUser();
        auditLogService.recordInCurrentTransaction(AuditEventType.ROLE_REQUEST_CANCELLED, true,
                userId, user.getUsername(), "USER", userId, "Role request cancelled by the user", null);
        return RoleRequestResponse.forTheUser(request);
    }

    // ---- The administrator ----

    /** status null = all of them. */
    @Transactional(readOnly = true)
    public PagedResponse<RoleRequestResponse> findAll(RoleRequestStatus status, int page, int size,
                                                      String sortBy, String direction) {
        Pageable pageable = Paging.of(page, size, sortBy, direction, SORTABLE_FIELDS);
        Page<RoleRequest> requests = status == null
                ? roleRequestRepository.findAll(pageable)
                : roleRequestRepository.findByStatus(status, pageable);
        return PagedResponse.from(requests.map(RoleRequestResponse::forAdministrators));
    }

    /** Gives the user the role, by the same rules as when an administrator changes it directly. */
    @Transactional
    public RoleRequestResponse approve(Long requestId, ApproveRoleRequest decision, Long actorUserId) {
        RoleRequest request = findPending(requestId, actorUserId);
        AppUser user = request.getUser();
        userService.changeRole(user.getId(),
                new ChangeRoleRequest(request.getRequestedRole(), decision.districtId(), decision.farmerId()),
                actorUserId);
        request.approve(findUser(actorUserId), user.getDistrict());
        recordDecision(AuditEventType.ROLE_REQUEST_APPROVED, request, "Request for " + request.getRequestedRole()
                + " approved");
        return RoleRequestResponse.forAdministrators(request);
    }

    @Transactional
    public RoleRequestResponse deny(Long requestId, DenyRoleRequest decision, Long actorUserId) {
        RoleRequest request = findPending(requestId, actorUserId);
        request.deny(findUser(actorUserId), decision.reason().strip());
        recordDecision(AuditEventType.ROLE_REQUEST_DENIED, request, "Request for " + request.getRequestedRole()
                + " denied: " + request.getDenialReason());
        return RoleRequestResponse.forAdministrators(request);
    }

    /** Also writes the changes to the database now, so that a second decision at the same moment fails here. */
    private void recordDecision(AuditEventType eventType, RoleRequest request, String details) {
        roleRequestRepository.saveAndFlush(request);
        AppUser user = request.getUser();
        AppUser administrator = request.getDecidedBy();
        auditLogService.recordInCurrentTransaction(eventType, true,
                administrator.getId(), administrator.getUsername(), "USER", user.getId(), details, null);
        if (user.getEmail() != null && user.isEmailVerified()) {
            eventPublisher.publishEvent(new RoleRequestDecidedEvent(user.getUsername(), user.getEmail(),
                    request.getRequestedRole(), request.getDenialReason(), Messages.currentLanguage()));
        }
    }

    private RoleRequest findPending(Long requestId, Long actorUserId) {
        RoleRequest request = roleRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Role request not found."));
        if (request.getUser().getId().equals(actorUserId)) {
            throw new ConflictException("Another administrator must decide about your own request.");
        }
        if (!request.isPending()) {
            throw new ConflictException("This request has already been decided or cancelled.");
        }
        return request;
    }

    private District districtFor(AskForRoleRequest request) {
        boolean needsDistrict = request.role() == Role.FIELD_OFFICER || request.role() == Role.DISTRICT_AGRONOMIST;
        if (needsDistrict != (request.districtId() != null)) {
            throw new BadRequestException(needsDistrict
                    ? "This role requires a district." : "This role must not have a district.");
        }
        return needsDistrict
                ? districtRepository.findById(request.districtId())
                        .orElseThrow(() -> new ResourceNotFoundException("District not found."))
                : null;
    }

    private AppUser findUser(Long userId) {
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
