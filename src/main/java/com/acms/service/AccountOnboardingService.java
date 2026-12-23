package com.acms.service;

import com.acms.common.BaseService;
import com.acms.common.MessageResponse;
import com.acms.common.Messages;
import com.acms.dto.RegisterRequest;
import com.acms.entity.AppUser;
import com.acms.entity.District;
import com.acms.entity.EmailVerificationToken;
import com.acms.entity.Farmer;
import com.acms.enums.AuditEventType;
import com.acms.enums.Role;
import com.acms.exception.BadRequestException;
import com.acms.exception.ConflictException;
import com.acms.mail.AccountDetailsChangedEvent;
import com.acms.mail.CredentialsIssuedEvent;
import com.acms.mail.EmailChangedEvent;
import com.acms.repository.AppUserRepository;
import com.acms.repository.EmailVerificationTokenRepository;
import com.acms.repository.PasswordResetTokenRepository;
import com.acms.security.LoginAttemptLimiter;
import com.acms.security.SecureTokens;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Creating accounts, issuing one-time passwords and verifying email addresses. */
@Service
@RequiredArgsConstructor
public class AccountOnboardingService extends BaseService {

    static final Duration VERIFICATION_LINK_VALIDITY = Duration.ofHours(24);
    private static final String INVALID_LINK = "The verification link is invalid, already used or expired.";

    private final AppUserRepository appUserRepository;
    private final EmailVerificationTokenRepository tokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher eventPublisher;
    private final AuditLogService auditLogService;
    private final LoginAttemptLimiter loginAttemptLimiter;

    /** Public sign-up. The very first account becomes System Administrator; everyone after that is a FARMER. */
    @Transactional
    public MessageResponse register(RegisterRequest request) {
        // Lock first, then count. Without the lock, two registrations on an empty database could
        // both count 0 users and both become administrator.
        appUserRepository.lockRegistrations();

        String username = request.username();
        String email = normaliseEmail(request.email());
        if (appUserRepository.existsByUsername(username)) {
            throw ConflictException.onField("username", "Username is already in use.");
        }
        if (appUserRepository.existsByEmail(email)) {
            throw ConflictException.onField("email", "Email address is already in use.");
        }

        boolean firstUser = appUserRepository.count() == 0;
        Role role = firstUser ? Role.SYSTEM_ADMIN : Role.FARMER;

        AppUser saved = createAccount(username, email, role, null, null, firstUser);
        auditLogService.recordInCurrentTransaction(AuditEventType.USER_REGISTERED, true,
                saved.getId(), saved.getUsername(), "USER", saved.getId(),
                "Self-registered with role " + role, null);

        return new MessageResponse(
                "Account created. Check your email for a verification link and a one-time password.");
    }

    /**
     * Saves a new account with a random one-time password and schedules the account email.
     * The caller has already checked the role and its district or farmer scope.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public AppUser createAccount(String username, String email, Role role,
                                 District district, Farmer farmer, boolean firstAdministrator) {
        String temporaryPassword = SecureTokens.temporaryPassword();
        AppUser user = new AppUser(username, email, passwordEncoder.encode(temporaryPassword), role);
        if (district != null) {
            user.assignDistrict(district);
        } else if (farmer != null) {
            user.assignFarmer(farmer);
        }
        AppUser saved = appUserRepository.save(user);

        String verificationToken = newVerificationToken(saved);
        // Sent by AccountEmailSender only AFTER this transaction commits.
        eventPublisher.publishEvent(new CredentialsIssuedEvent(saved.getUsername(), saved.getEmail(),
                temporaryPassword, verificationToken, firstAdministrator, Messages.currentLanguage()));
        return saved;
    }

    /** New one-time password (and a new verification link if the email is not verified yet). */
    @Transactional(propagation = Propagation.MANDATORY)
    public void reissueCredentials(AppUser user) {
        String temporaryPassword = SecureTokens.temporaryPassword();
        user.resetToTemporaryPassword(passwordEncoder.encode(temporaryPassword));
        loginAttemptLimiter.forget(user.getUsername());   // a blocked user can log in with the new password at once
        appUserRepository.save(user);

        String verificationToken = null;
        if (!user.isEmailVerified()) {
            tokenRepository.invalidateUnusedForUser(user.getId(), Instant.now());   // old links stop working
            verificationToken = newVerificationToken(user);
        }
        eventPublisher.publishEvent(new CredentialsIssuedEvent(user.getUsername(), user.getEmail(),
                temporaryPassword, verificationToken, false, Messages.currentLanguage()));
    }

    /**
     * After an administrator corrected the username or email address: every link sent to an old address stops
     * working, and the user is told at the address the account has now.
     *  - The user never replaced the one-time password: it went to the wrong address, so a new one is sent.
     *  - A disabled account gets no email. "Reset password" sends everything once it is enabled again.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public void announceNewDetails(AppUser user, boolean emailChanged) {
        if (emailChanged) {
            tokenRepository.invalidateUnusedForUser(user.getId(), Instant.now());
            passwordResetTokenRepository.invalidateUnusedForUser(user.getId(), Instant.now());
        }
        if (!user.isEnabled()) {
            return;
        }
        if (emailChanged && user.isMustChangePassword()) {
            reissueCredentials(user);
            return;
        }
        eventPublisher.publishEvent(new AccountDetailsChangedEvent(user.getUsername(), user.getEmail(),
                emailChanged ? newVerificationToken(user) : null, Messages.currentLanguage()));
    }

    /** The link in the email. Works once, for 24 hours. */
    @Transactional
    public MessageResponse verifyEmail(String rawToken) {
        Instant now = Instant.now();
        Optional<EmailVerificationToken> found = (rawToken == null || rawToken.isBlank())
                ? Optional.empty()
                : tokenRepository.findByTokenHash(SecureTokens.sha256Hex(rawToken.trim()));

        if (found.isEmpty() || !found.get().isUsable(now) || isStaleEmailChange(found.get())) {
            Long userId = found.map(token -> token.getUser().getId()).orElse(null);
            auditLogService.record(AuditEventType.EMAIL_VERIFICATION_FAILED, false, userId, null,
                    "USER", userId, "Invalid, already used or expired verification link", null);
            throw new BadRequestException(INVALID_LINK);
        }

        EmailVerificationToken token = found.get();
        token.markUsed(now);
        AppUser user = token.getUser();
        if (token.getNewEmail() != null) {
            return moveToNewEmail(user, token.getNewEmail(), now);
        }
        user.markEmailVerified();

        auditLogService.recordInCurrentTransaction(AuditEventType.EMAIL_VERIFIED, true,
                user.getId(), user.getUsername(), "USER", user.getId(), "Email address verified", null);
        return new MessageResponse(user.isMustChangePassword()
                ? "Your email address is verified. You can now log in with the one-time password from the email."
                : "Your email address is verified. You can now log in with your usual password.");
    }

    /**
     * A link to a new address stops working when the account is disabled or gets another password. So an intruder
     * who asked for one cannot use it after the owner has changed the password.
     */
    private static boolean isStaleEmailChange(EmailVerificationToken token) {
        AppUser user = token.getUser();
        return token.getNewEmail() != null
                && (!user.isEnabled() || !token.getCreatedAt().isAfter(user.getPasswordChangedAt()));
    }

    private MessageResponse moveToNewEmail(AppUser user, String newEmail, Instant now) {
        // Checked when the link was asked for, and again here: someone else may have taken the address since.
        if (appUserRepository.existsByEmail(newEmail)) {
            throw new ConflictException("Email address is already in use.");
        }
        String oldEmail = user.getEmail();
        user.changeToVerifiedEmail(newEmail);
        appUserRepository.saveAndFlush(user);   // flush now so a constraint error appears here
        tokenRepository.invalidateUnusedForUser(user.getId(), now);   // links sent to the old address stop working
        passwordResetTokenRepository.invalidateUnusedForUser(user.getId(), now);
        auditLogService.recordInCurrentTransaction(AuditEventType.EMAIL_CHANGED, true,
                user.getId(), user.getUsername(), "USER", user.getId(), "Email address changed by the user", null);
        if (oldEmail != null) {
            eventPublisher.publishEvent(new EmailChangedEvent(
                    user.getUsername(), oldEmail, Messages.currentLanguage()));
        }
        return new MessageResponse("Your email address has been changed. ACMS uses the new one from now on.");
    }

    public static String normaliseEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String newVerificationToken(AppUser user) {
        String rawToken = SecureTokens.urlToken();
        tokenRepository.save(new EmailVerificationToken(user, SecureTokens.sha256Hex(rawToken),
                Instant.now().plus(VERIFICATION_LINK_VALIDITY)));
        return rawToken;   // only the hash is stored; the raw token goes only into the email
    }
}
