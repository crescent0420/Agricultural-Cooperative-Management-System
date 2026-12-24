package com.acms.security;

import com.acms.service.JwtTokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * A demo visitor may look, never change: every request with a demo token that is not a read is refused here, before
 * any controller. One rule for all endpoints, so a new endpoint is covered without anybody thinking of it.
 * Not a @Component: Spring Boot would run it a second time, outside Spring Security.
 */
@RequiredArgsConstructor
public class DemoReadOnlyFilter extends OncePerRequestFilter {

    private static final Set<String> READS = Set.of("GET", "HEAD", "OPTIONS");

    private final SecurityErrorHandlers errorHandlers;

    /** Whether this login came from the "Open the demo as..." buttons. */
    public static boolean isDemo(Authentication authentication) {
        return authentication instanceof JwtAuthenticationToken jwt
                && Boolean.TRUE.equals(jwt.getToken().getClaims().get(JwtTokenService.DEMO_CLAIM));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (!READS.contains(request.getMethod()) && isDemo(SecurityContextHolder.getContext().getAuthentication())) {
            errorHandlers.demoIsReadOnly(request, response);
            return;
        }
        chain.doFilter(request, response);
    }
}
