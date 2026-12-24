package com.acms.service;

import com.acms.common.BaseService;
import com.acms.config.DemoDataSeeder;
import com.acms.dto.LoginResponse;
import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.exception.ResourceNotFoundException;
import com.acms.repository.AppUserRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * "Open the demo as...": lets a visitor look around as one of the seeded demo accounts, without a password.
 *
 * Safe by design:
 *  - OFF unless DEMO_LOGIN=true;
 *  - the token is marked as a demo token, and DemoReadOnlyFilter refuses every change made with it;
 *  - only the seeded accounts below, recognised by username, role AND the made-up email domain. There is no
 *    System Administrator among them, because that role sees everybody's email address and the audit log.
 * These logins are not in the audit log: they change nothing, and visitors would bury the real entries.
 */
@Service
public class DemoLoginService extends BaseService {

    private record DemoAccount(Role role, String username) {
    }

    /** In the order the login page shows them. */
    private static final List<DemoAccount> ACCOUNTS = List.of(
            new DemoAccount(Role.FARMER, "demo.farmer"),
            new DemoAccount(Role.FIELD_OFFICER, "demo.officer"),
            new DemoAccount(Role.DISTRICT_AGRONOMIST, "demo.agronomist"),
            new DemoAccount(Role.UNION_REGISTRAR, "demo.registrar"),
            new DemoAccount(Role.FINANCE_OFFICER, "demo.finance"));

    private final boolean enabled;
    private final AppUserRepository userRepository;
    private final JwtTokenService jwtTokenService;

    public DemoLoginService(@Value("${acms.demo-login.enabled:false}") boolean enabled,
                            AppUserRepository userRepository, JwtTokenService jwtTokenService) {
        this.enabled = enabled;
        this.userRepository = userRepository;
        this.jwtTokenService = jwtTokenService;
    }

    /** The roles a visitor can open; empty when the demo is off. */
    @Transactional(readOnly = true)
    public List<Role> roles() {
        return ACCOUNTS.stream().filter(account -> find(account).isPresent()).map(DemoAccount::role).toList();
    }

    @Transactional(readOnly = true)
    public LoginResponse login(Role role) {
        AppUser user = ACCOUNTS.stream().filter(account -> account.role() == role).findFirst().flatMap(this::find)
                .orElseThrow(() -> new ResourceNotFoundException("The demo is not open for this role."));
        JwtTokenService.IssuedToken token = jwtTokenService.issueDemoToken(user.getId());
        return new LoginResponse(token.value(), "Bearer", token.expiresInSeconds(), false);
    }

    private Optional<AppUser> find(DemoAccount account) {
        if (!enabled) {
            return Optional.empty();
        }
        return userRepository.findByUsername(account.username())
                .filter(user -> user.getRole() == account.role())
                .filter(user -> user.getEmail() != null && user.getEmail().endsWith("@" + DemoDataSeeder.EMAIL_DOMAIN))
                .filter(user -> user.isEnabled() && user.isEmailVerified() && !user.isMustChangePassword());
    }
}
