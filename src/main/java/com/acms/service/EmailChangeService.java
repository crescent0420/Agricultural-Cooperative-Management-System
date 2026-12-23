package com.acms.service;

import com.acms.common.BaseService;
import com.acms.common.MessageResponse;
import com.acms.common.Messages;
import com.acms.dto.ChangeEmailRequest;
import com.acms.entity.AppUser;
import com.acms.entity.EmailVerificationToken;
import com.acms.enums.AuditEventType;
import com.acms.exception.BadRequestException;
import com.acms.exception.ConflictException;
import com.acms.exception.ResourceNotFoundException;
import com.acms.exception.TooManyRequestsException;
import com.acms.mail.EmailChangeRequestedEvent;
import com.acms.repository.AppUserRepository;
import com.acms.repository.EmailVerificationTokenRepository;
import com.acms.security.SecureTokens;
import java.time.Duration;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Users change their own email address. Nothing changes until they open the link sent to the new address
 * (AccountOnboardingService.verifyEmail), so a typing mistake cannot lock anyone out.
 */
@Service
@RequiredArgsConstructor
public class EmailChangeService extends BaseService {

    /** At most one email in this time, so nobody can flood someone else's inbox. */
    private static final Duration WAIT_BETWEEN_EMAILS = Duration.ofMinutes(2);

    private final AppUserRepository appUserRepository;
    private final EmailVerificationTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher eventPublisher;
    private final AuditLogService auditLogService;

    @Transactional
    public MessageResponse request(Long userId, ChangeEmailRequest request) {
        // Locks the account row: requests at the same moment wait for each other, so only one sends an email.
        AppUser user = appUserRepository.findAndLockById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.isMustChangePassword()) {
            throw new AccessDeniedException("The one-time password must be replaced first.");
        }
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            auditLogService.record(AuditEventType.EMAIL_CHANGE_FAILED, false,
                    userId, user.getUsername(), "USER", userId, "Current password verification failed", null);
            throw new BadRequestException("Current password is incorrect.");
        }
        String newEmail = AccountOnboardingService.normaliseEmail(request.newEmail());
        if (newEmail.equals(user.getEmail())) {
            throw ConflictException.onField("newEmail", "This is already your email address.");
        }
        if (appUserRepository.existsByEmail(newEmail)) {
            throw ConflictException.onField("newEmail", "Email address is already in use.");
        }
        Instant now = Instant.now();
        if (tokenRepository.existsByUserIdAndNewEmailIsNotNullAndCreatedAtAfter(
                userId, now.minus(WAIT_BETWEEN_EMAILS))) {
            throw new TooManyRequestsException(WAIT_BETWEEN_EMAILS.toSeconds(),
                    "A link was sent less than 2 minutes ago. Please wait before asking for another one.");
        }

        tokenRepository.invalidateUnusedEmailChanges(userId, now);
        String rawToken = SecureTokens.urlToken();
        tokenRepository.save(EmailVerificationToken.forNewEmail(user, newEmail, SecureTokens.sha256Hex(rawToken),
                now.plus(AccountOnboardingService.VERIFICATION_LINK_VALIDITY)));
        auditLogService.recordInCurrentTransaction(AuditEventType.EMAIL_CHANGE_REQUESTED, true,
                userId, user.getUsername(), "USER", userId, "Confirmation link sent to the new address", null);
        // Sent by AccountEmailSender only AFTER this transaction commits.
        eventPublisher.publishEvent(new EmailChangeRequestedEvent(
                user.getUsername(), newEmail, rawToken, Messages.currentLanguage()));
        return new MessageResponse("Open the link we sent to the new address. Your email address changes then.");
    }
}
