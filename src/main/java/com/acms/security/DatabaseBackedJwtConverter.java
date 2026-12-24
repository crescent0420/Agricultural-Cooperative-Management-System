package com.acms.security;

import com.acms.entity.AppUser;
import com.acms.repository.AppUserRepository;
import com.acms.repository.DemoLinkRepository;
import com.acms.service.JwtTokenService;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DatabaseBackedJwtConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    /**
     * Given INSTEAD of the real role while the user still has to replace the one-time password.
     * It carries no permission, so no business endpoint accepts it; only /api/auth/me and
     * /api/auth/change-password (which only need a valid login) do.
     */
    public static final String PASSWORD_CHANGE_REQUIRED = "PASSWORD_CHANGE_REQUIRED";

    private final AppUserRepository appUserRepository;
    private final DemoLinkRepository demoLinkRepository;

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        final Long userId;
        try {
            userId = Long.valueOf(jwt.getSubject());
        } catch (NumberFormatException | NullPointerException ex) {
            throw new BadCredentialsException("Invalid access token.");
        }

        AppUser appUser = appUserRepository.findById(userId)
                .filter(AppUser::isEnabled)
                .filter(AppUser::isEmailVerified)
                .orElseThrow(() -> new BadCredentialsException("Invalid access token."));

        Object versionClaim = jwt.getClaims().get("token_version");
        if (!(versionClaim instanceof Number number) || number.longValue() != appUser.getTokenVersion()) {
            throw new BadCredentialsException("Invalid access token.");
        }

        // A demo visitor's token stops together with the link that opened it.
        if (jwt.hasClaim(JwtTokenService.DEMO_LINK_CLAIM)) {
            Object linkId = jwt.getClaims().get(JwtTokenService.DEMO_LINK_CLAIM);
            if (!(linkId instanceof Number id) || demoLinkRepository.findById(id.longValue())
                    .filter(link -> link.isUsable(Instant.now())).isEmpty()) {
                throw new BadCredentialsException("Invalid access token.");
            }
        }

        // While the one-time password is in use: one placeholder authority and NO permissions.
        // Otherwise: the role (ROLE_...) plus every permission the PermissionMatrix grants to that role.
        List<GrantedAuthority> authorities = new ArrayList<>();
        if (appUser.isMustChangePassword()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + PASSWORD_CHANGE_REQUIRED));
        } else {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + appUser.getRole().name()));
            for (Permission permission : PermissionMatrix.permissionsOf(appUser.getRole())) {
                authorities.add(new SimpleGrantedAuthority(permission.authority()));
            }
        }

        return new JwtAuthenticationToken(
                jwt,
                authorities,
                appUser.getId().toString());
    }
}
