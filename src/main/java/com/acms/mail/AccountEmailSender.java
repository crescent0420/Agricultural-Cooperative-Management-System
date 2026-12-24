package com.acms.mail;

import com.acms.common.Messages;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j
public class AccountEmailSender {

    /** SMTP, or Brevo when BREVO_API_KEY is set (BrevoMailSender). */
    private final MailSender mailSender;

    @Value("${acms.mail.from}")
    private String from;

    /** Where the web app runs; the verification link opens its /verify-email page, which calls the API. */
    @Value("${acms.app.base-url}")
    private String baseUrl;

    /**
     * AFTER_COMMIT: the email is sent only once the account is really saved. If the database
     * transaction fails, no email goes out, so nobody receives a password for an account that does not exist.
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCredentialsIssued(CredentialsIssuedEvent event) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(event.email());
        message.setSubject(Messages.sayIn(event.language(), "Your ACMS account"));
        message.setText(body(event));
        try {
            mailSender.send(message);
            log.info("Account email sent to user '{}'.", event.username());
        } catch (MailException ex) {
            // The account exists; an administrator can send new credentials with
            // POST /api/users/{id}/reset-password. Only the error message is logged, never the email body.
            log.error("Could not send the account email to user '{}': {}", event.username(),
                    ex.getMostSpecificCause().getMessage());
        }
    }

    /**
     * @Async: sent on a background thread. Otherwise the answer to "forgot password" would take longer for an
     * address that has an account, and that difference would give the account away.
     */
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onPasswordResetRequested(PasswordResetRequestedEvent event) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(event.email());
        message.setSubject(Messages.sayIn(event.language(), "Reset your ACMS password"));
        String language = event.language();
        message.setText(Messages.sayIn(language, "Hello {0},", event.username()) + "\n\n"
                + Messages.sayIn(language, "Someone asked to reset the password of your ACMS account.") + "\n"
                + Messages.sayIn(language, "To choose a new password, open this link (it works once, for {0} minutes):",
                        event.validMinutes()) + "\n"
                + baseUrl + "/reset-password?token=" + event.resetToken() + "\n\n"
                + Messages.sayIn(language, "If you did not ask for this, ignore this email: your password stays the same.")
                + "\n");
        try {
            mailSender.send(message);
            log.info("Password reset email sent to user '{}'.", event.username());
        } catch (MailException ex) {
            // The user can ask again after 2 minutes. The link itself is never logged.
            log.error("Could not send the password reset email to user '{}': {}", event.username(),
                    ex.getMostSpecificCause().getMessage());
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onAccountDetailsChanged(AccountDetailsChangedEvent event) {
        String language = event.language();
        StringBuilder text = new StringBuilder();
        text.append(Messages.sayIn(language, "Hello {0},", event.username())).append("\n\n");
        text.append(Messages.sayIn(language, "An administrator corrected the details of your ACMS account."))
                .append("\n\n");
        text.append(Messages.sayIn(language, "Username: {0}", event.username())).append('\n');
        text.append(Messages.sayIn(language, "Your password stays the same.")).append("\n\n");
        if (event.verificationToken() != null) {
            text.append(Messages.sayIn(language,
                    "Before your next login, confirm this email address (the link works once, for 24 hours):"))
                    .append('\n').append(baseUrl).append("/verify-email?token=").append(event.verificationToken())
                    .append("\n\n");
        }
        text.append(Messages.sayIn(language, "If you did not expect this email, you can ignore it.")).append('\n');

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(event.email());
        message.setSubject(Messages.sayIn(language, "Your ACMS account"));
        message.setText(text.toString());
        try {
            mailSender.send(message);
            log.info("Account details email sent to user '{}'.", event.username());
        } catch (MailException ex) {
            // The change is saved; "Reset password" sends a new confirmation link. The link is never logged.
            log.error("Could not send the account details email to user '{}': {}", event.username(),
                    ex.getMostSpecificCause().getMessage());
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onEmailChangeRequested(EmailChangeRequestedEvent event) {
        String language = event.language();
        send(event.newEmail(), Messages.sayIn(language, "Confirm your new email address for ACMS"),
                Messages.sayIn(language, "Hello {0},", event.username()) + "\n\n"
                        + Messages.sayIn(language, "You asked to use this email address for your ACMS account.") + "\n"
                        + Messages.sayIn(language,
                                "To confirm the change, open this link (it works once, for 24 hours):") + "\n"
                        + baseUrl + "/verify-email?token=" + event.verificationToken() + "\n\n"
                        + Messages.sayIn(language, "If you did not expect this email, you can ignore it.") + "\n",
                event.username());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onEmailChanged(EmailChangedEvent event) {
        String language = event.language();
        send(event.oldEmail(), Messages.sayIn(language, "The email address of your ACMS account was changed"),
                Messages.sayIn(language, "Hello {0},", event.username()) + "\n\n"
                        + Messages.sayIn(language,
                                "Your ACMS account now uses another email address, so emails no longer come here.")
                        + "\n"
                        + Messages.sayIn(language,
                                "If you did not do this, tell your System Administrator at once.") + "\n",
                event.username());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onUsernameChanged(UsernameChangedEvent event) {
        String language = event.language();
        send(event.email(), Messages.sayIn(language, "The username of your ACMS account was changed"),
                Messages.sayIn(language, "Hello {0},", event.username()) + "\n\n"
                        + Messages.sayIn(language, "From now on, log in with this username: {0}", event.username())
                        + "\n"
                        + Messages.sayIn(language, "Your password stays the same.") + "\n"
                        + Messages.sayIn(language,
                                "If you did not do this, tell your System Administrator at once.") + "\n",
                event.username());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRoleRequestDecided(RoleRequestDecidedEvent event) {
        String language = event.language();
        String decision = event.denialReason() == null
                ? Messages.sayIn(language, "Your request was approved. Your role in ACMS is now: {0}.", event.role())
                : Messages.sayIn(language, "Your request for this role was denied: {0}.", event.role()) + "\n"
                        + Messages.sayIn(language, "Reason: {0}", event.denialReason());
        send(event.email(), Messages.sayIn(language, "Your request for another role in ACMS"),
                Messages.sayIn(language, "Hello {0},", event.username()) + "\n\n" + decision + "\n",
                event.username());
    }

    private void send(String to, String subject, String text, String username) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        try {
            mailSender.send(message);
            log.info("Email about a change of the account sent to user '{}'.", username);
        } catch (MailException ex) {
            // Only the error message is logged, never the text: it can hold a link.
            log.error("Could not send the email about a change of the account to user '{}': {}", username,
                    ex.getMostSpecificCause().getMessage());
        }
    }

    private String body(CredentialsIssuedEvent event) {
        String language = event.language();
        StringBuilder text = new StringBuilder();
        text.append(Messages.sayIn(language, "Hello {0},", event.username())).append("\n\n");
        text.append(Messages.sayIn(language,
                "Your account in the Agricultural Cooperative Management System (ACMS) is ready.")).append('\n');
        if (event.firstAdministrator()) {
            text.append(Messages.sayIn(language,
                    "You are the first user, so your account has System Administrator rights.")).append('\n');
        }
        text.append('\n').append(Messages.sayIn(language, "Username: {0}", event.username())).append('\n');
        text.append(Messages.sayIn(language, "One-time password: {0}", event.temporaryPassword())).append("\n\n");

        int step = 1;
        if (event.verificationToken() != null) {
            text.append(Messages.sayIn(language,
                    "Step {0} - Confirm your email address (the link works once, for 24 hours):", step++)).append('\n');
            text.append(baseUrl).append("/verify-email?token=").append(event.verificationToken()).append("\n\n");
        }
        text.append(Messages.sayIn(language, "Step {0} - Log in with the one-time password. "
                + "You must choose your own password before you can use the system.", step)).append("\n\n");
        text.append(Messages.sayIn(language, "If you did not expect this email, you can ignore it.")).append('\n');
        return text.toString();
    }
}
