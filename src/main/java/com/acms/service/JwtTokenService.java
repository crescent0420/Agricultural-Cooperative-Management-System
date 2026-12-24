package com.acms.service;

import com.acms.common.BaseService;
import com.acms.config.JwtProperties;
import com.acms.entity.AppUser;
import com.acms.repository.AppUserRepository;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JwtTokenService extends BaseService {

    /** In the token of a demo visitor: the id of the link that opened it. Such a token can only read (DemoReadOnlyFilter). */
    public static final String DEMO_LINK_CLAIM = "demo_link";

    private final JwtEncoder jwtEncoder;
    private final JwtProperties jwtProperties;
    private final AppUserRepository appUserRepository;

    public IssuedToken issueToken(Long userId) {
        return issueToken(userId, null);
    }

    public IssuedToken issueDemoToken(Long userId, Long demoLinkId) {
        return issueToken(userId, demoLinkId);
    }

    private IssuedToken issueToken(Long userId, Long demoLinkId) {
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found."));

        Instant issuedAt = Instant.now();
        Instant expiresAt = issuedAt.plusSeconds(
                Math.multiplyExact(jwtProperties.ttlMinutes(), 60L)
        );

        JwtClaimsSet.Builder claims = JwtClaimsSet.builder()
                .issuer(jwtProperties.issuer())
                .subject(userId.toString())
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .id(UUID.randomUUID().toString())
                .claim("token_version", user.getTokenVersion());
        if (demoLinkId != null) {
            claims.claim(DEMO_LINK_CLAIM, demoLinkId);
        }

        String token = jwtEncoder.encode(
                JwtEncoderParameters.from(
                        org.springframework.security.oauth2.jwt.JwsHeader
                                .with(MacAlgorithm.HS256)
                                .build(),
                        claims.build()
                )
        ).getTokenValue();

        return new IssuedToken(
                token,
                Math.max(
                        0L,
                        expiresAt.getEpochSecond() - issuedAt.getEpochSecond()
                )
        );
    }

    public record IssuedToken(String value, long expiresInSeconds) {
    }
}