package com.acms.service;

import com.acms.common.BaseService;
import com.acms.common.PagedResponse;
import com.acms.common.Paging;
import com.acms.config.DemoDataSeeder;
import com.acms.dto.CreateDemoLinkRequest;
import com.acms.dto.DemoLinkResponse;
import com.acms.dto.LoginResponse;
import com.acms.entity.AppUser;
import com.acms.entity.DemoLink;
import com.acms.enums.AuditEventType;
import com.acms.enums.Role;
import com.acms.exception.BadRequestException;
import com.acms.exception.BusinessRuleException;
import com.acms.exception.ConflictException;
import com.acms.exception.ResourceNotFoundException;
import com.acms.repository.AppUserRepository;
import com.acms.repository.DemoLinkRepository;
import com.acms.security.SecureTokens;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * An administrator makes a link; whoever has it looks around as one of the seeded demo accounts, without a password.
 *
 * Safe by design:
 *  - nothing on the website shows that there is a demo: it only opens with a working link;
 *  - a link stops at its end date, or when an administrator turns it off, and so do the visits it opened
 *    (DatabaseBackedJwtConverter checks the link at every request);
 *  - DemoReadOnlyFilter refuses every change made by a visitor;
 *  - only the seeded accounts below, recognised by username, role AND the made-up email domain. There is no
 *    System Administrator among them, because that role sees everybody's email address and the audit log.
 * The visits are counted on the link, not in the audit log; making a link and turning it off are in the audit log.
 */
@Service
@RequiredArgsConstructor
public class DemoLinkService extends BaseService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "createdAt", "expiresAt");

    private record DemoAccount(Role role, String username) {
    }

    /** In the order the visitor sees them. */
    private static final List<DemoAccount> ACCOUNTS = List.of(
            new DemoAccount(Role.FARMER, "demo.farmer"),
            new DemoAccount(Role.FIELD_OFFICER, "demo.officer"),
            new DemoAccount(Role.DISTRICT_AGRONOMIST, "demo.agronomist"),
            new DemoAccount(Role.UNION_REGISTRAR, "demo.registrar"),
            new DemoAccount(Role.FINANCE_OFFICER, "demo.finance"));

    private final DemoLinkRepository demoLinkRepository;
    private final AppUserRepository appUserRepository;
    private final JwtTokenService jwtTokenService;
    private final AuditLogService auditLogService;

    // ---- The administrator ----

    @Transactional(readOnly = true)
    public PagedResponse<DemoLinkResponse> findAll(int page, int size, String sortBy, String direction) {
        Pageable pageable = Paging.of(page, size, sortBy, direction, SORTABLE_FIELDS);
        Instant now = Instant.now();
        return PagedResponse.from(demoLinkRepository.findAll(pageable).map(link -> DemoLinkResponse.from(link, now)));
    }

    /** The answer is the only place where the link's token is ever shown. */
    @Transactional
    public DemoLinkResponse create(CreateDemoLinkRequest request, Long actorUserId) {
        if (openRoles().isEmpty()) {
            throw new BusinessRuleException("This system has no demo accounts, so a link would open nothing.");
        }
        AppUser administrator = findUser(actorUserId);
        Instant now = Instant.now();
        String token = SecureTokens.urlToken();
        DemoLink link = demoLinkRepository.saveAndFlush(new DemoLink(request.label().strip(),
                SecureTokens.sha256Hex(token), now.plus(Duration.ofDays(request.days())), administrator));
        record(AuditEventType.DEMO_LINK_CREATED, link, administrator, "Demo link for " + link.getLabel()
                + ", works for " + request.days() + " days");
        return DemoLinkResponse.withToken(link, token, now);
    }

    @Transactional
    public DemoLinkResponse turnOff(Long linkId, Long actorUserId) {
        DemoLink link = demoLinkRepository.findById(linkId)
                .orElseThrow(() -> new ResourceNotFoundException("Demo link not found."));
        Instant now = Instant.now();
        if (!link.isUsable(now)) {
            throw new ConflictException("This demo link has already stopped working.");
        }
        link.turnOff(now);
        record(AuditEventType.DEMO_LINK_TURNED_OFF, link, findUser(actorUserId),
                "Demo link for " + link.getLabel() + " turned off");
        return DemoLinkResponse.from(link, now);
    }

    // ---- The visitor ----

    /** The roles the link opens. */
    @Transactional(readOnly = true)
    public List<Role> rolesFor(String token) {
        findWorking(token);
        return openRoles();
    }

    @Transactional
    public LoginResponse open(String token, Role role) {
        DemoLink link = findWorking(token);
        AppUser user = ACCOUNTS.stream().filter(account -> account.role() == role).findFirst().flatMap(this::find)
                .orElseThrow(() -> new ResourceNotFoundException("The demo is not open for this role."));
        demoLinkRepository.countOpening(link.getId(), Instant.now());
        JwtTokenService.IssuedToken issued = jwtTokenService.issueDemoToken(user.getId(), link.getId());
        return new LoginResponse(issued.value(), "Bearer", issued.expiresInSeconds(), false);
    }

    private DemoLink findWorking(String token) {
        return demoLinkRepository.findByTokenHash(SecureTokens.sha256Hex(token.strip()))
                .filter(link -> link.isUsable(Instant.now()))
                .orElseThrow(() -> new BadRequestException(
                        "This demo link does not work (any more). Ask the person who sent it for a new one."));
    }

    private List<Role> openRoles() {
        return ACCOUNTS.stream().filter(account -> find(account).isPresent()).map(DemoAccount::role).toList();
    }

    private Optional<AppUser> find(DemoAccount account) {
        return appUserRepository.findByUsername(account.username())
                .filter(user -> user.getRole() == account.role())
                .filter(user -> user.getEmail() != null && user.getEmail().endsWith("@" + DemoDataSeeder.EMAIL_DOMAIN))
                .filter(user -> user.isEnabled() && user.isEmailVerified() && !user.isMustChangePassword());
    }

    private void record(AuditEventType eventType, DemoLink link, AppUser administrator, String details) {
        auditLogService.recordInCurrentTransaction(eventType, true, administrator.getId(), administrator.getUsername(),
                "DEMO_LINK", link.getId(), details, null);
    }

    private AppUser findUser(Long userId) {
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
