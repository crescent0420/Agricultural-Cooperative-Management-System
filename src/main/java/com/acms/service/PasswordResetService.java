package com.acms.service;

import com.acms.common.BaseService;
import com.acms.common.MessageResponse;
import com.acms.common.Messages;
import com.acms.dto.ForgotPasswordRequest;
import com.acms.dto.ResetPasswordRequest;
import com.acms.entity.AppUser;
import com.acms.entity.PasswordResetToken;
import com.acms.enums.AuditEventType;
import com.acms.exception.BadRequestException;
import com.acms.mail.PasswordResetRequestedEvent;
import com.acms.repository.AppUserRepository;
import com.acms.repository.PasswordResetTokenRepository;
import com.acms.security.LoginAttemptLimiter;
import com.acms.security.PasswordRules;
import com.acms.security.SecureTokens;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** For users who forgot their password. They ask for a link by email, then choose a new password with it. */
@Service
@RequiredArgsConstructor
public class PasswordResetService extends BaseService {

    private static final Duration LINK_VALIDITY = Duration.ofMinutes(30);
    /** At most one email per account in this time, so nobody can flood someone else's inbox. */
    private static final Duration WAIT_BETWEEN_EMAILS = Duration.ofMinutes(2);
    private static final String SAME_ANSWER_FOR_EVERYONE =
            "If an active account uses this email address, a link to choose a new password has been sent to it. "
                    + "The link works once, for 30 minutes.";
    private static final String INVALID_LINK =
            "The password reset link is invalid, already used or expired. Ask for a new one.";

    private final AppUserRepository appUserRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher eventPublisher;
    private final AuditLogService auditLogService;
    private final LoginAttemptLimiter loginAttemptLimiter;

    /**
     * Always gives the same answer, so this endpoint does not tell a stranger which addresses have an account.
     * The audit log records what really happened.
     */
    @Transactional
    public MessageResponse requestLink(ForgotPasswordRequest request) {
        // Locks the account row: requests at the same moment wait for each other, so only one sends an email.
        Optional<AppUser> found = appUserRepository.findAndLockByEmail(
                AccountOnboardingService.normaliseEmail(request.email()));
        Instant now = Instant.now();

        if (found.isEmpty()) {
            audit(false, null, "No account uses the given email address");
        } else if (!found.get().isEnabled()) {
            audit(false, found.get(), "Account is disabled; no link sent");
        } else if (tokenRepository.existsByUserIdAndCreatedAtAfter(
                found.get().getId(), now.minus(WAIT_BETWEEN_EMAILS))) {
            audit(false, found.get(), "A link was sent less than 2 minutes ago; no new link sent");
        } else {
            sendLink(found.get(), now);
        }
        return new MessageResponse(SAME_ANSWER_FOR_EVERYONE);
    }

    /** The link in the email. Works once, for 30 minutes. A refused password does not use up the link. */
    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        Instant now = Instant.now();
        Optional<PasswordResetToken> found =
                tokenRepository.findByTokenHash(SecureTokens.sha256Hex(request.token().trim()));

        if (found.isEmpty() || !found.get().isUsable(now)) {
            Long userId = found.map(token -> token.getUser().getId()).orElse(null);
            auditLogService.record(AuditEventType.PASSWORD_RESET_FAILED, false, userId, null,
                    "USER", userId, "Invalid, already used or expired password reset link", null);
            throw new BadRequestException(INVALID_LINK);
        }

        PasswordResetToken token = found.get();
        AppUser user = token.getUser();
        PasswordRules.check(user.getUsername(), request.newPassword());
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must differ from the current password.");
        }

        token.markUsed(now);
        // Also increases the token version: everyone logged in to this account is logged out.
        user.changePasswordHash(passwordEncoder.encode(request.newPassword()));
        // The link arrived in this inbox, which is exactly what the verification link proves. Without this,
        // someone who never clicked that link would have a new password but still could not log in.
        user.markEmailVerified();
        loginAttemptLimiter.forget(user.getUsername());   // a blocked user can log in with the new password at once

        auditLogService.recordInCurrentTransaction(AuditEventType.PASSWORD_RESET, true,
                user.getId(), user.getUsername(), "USER", user.getId(),
                "New password chosen with an emailed link", null);
        return new MessageResponse("Your password has been changed. You can now log in with it.");
    }

    private void sendLink(AppUser user, Instant now) {
        tokenRepository.invalidateUnusedForUser(user.getId(), now);   // only the newest link works
        String rawToken = SecureTokens.urlToken();
        tokenRepository.save(new PasswordResetToken(user, SecureTokens.sha256Hex(rawToken), now.plus(LINK_VALIDITY)));
        audit(true, user, "Password reset link emailed");
        // Sent by AccountEmailSender only AFTER this transaction commits.
        eventPublisher.publishEvent(new PasswordResetRequestedEvent(
                user.getUsername(), user.getEmail(), rawToken, LINK_VALIDITY.toMinutes(),
                Messages.currentLanguage()));
    }

    private void audit(boolean linkSent, AppUser user, String details) {
        Long userId = user == null ? null : user.getId();
        auditLogService.recordInCurrentTransaction(AuditEventType.PASSWORD_RESET_REQUESTED, linkSent,
                userId, user == null ? null : user.getUsername(), "USER", userId, details, null);
    }
}
