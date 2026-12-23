package com.acms.mail;

import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.mail.MailParseException;
import org.springframework.mail.MailSendException;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Sends emails through Brevo's web address (HTTPS) instead of SMTP, because the free plan of the hosting service
 * Render blocks the SMTP ports. It exists only when BREVO_API_KEY is set. Spring Boot then leaves out its own SMTP
 * sender, so the rest of the application does not notice the difference: both are a {@link MailSender}.
 */
@Component
@ConditionalOnExpression("!'${acms.mail.brevo-api-key:}'.isBlank()")
public class BrevoMailSender implements MailSender {

    static final String ADDRESS = "https://api.brevo.com/v3/smtp/email";
    private static final Duration TIMEOUT = Duration.ofSeconds(10);

    /** The names of these fields are the names Brevo expects. */
    record Contact(String name, String email) {
    }

    record Email(Contact sender, List<Recipient> to, String subject, String textContent) {
    }

    record Recipient(String email) {
    }

    private final RestClient brevo;

    @Autowired
    public BrevoMailSender(@Value("${acms.mail.brevo-api-key}") String apiKey) {
        this(RestClient.builder().requestFactory(withTimeouts()), apiKey);
    }

    /** For tests, which replace the network. */
    BrevoMailSender(RestClient.Builder builder, String apiKey) {
        this.brevo = builder.baseUrl(ADDRESS).defaultHeader("api-key", apiKey.trim()).build();
    }

    @Override
    public void send(SimpleMailMessage... messages) {
        for (SimpleMailMessage message : messages) {
            sendOne(message);
        }
    }

    private void sendOne(SimpleMailMessage message) {
        Email email = new Email(sender(message.getFrom()),
                Arrays.stream(message.getTo()).map(Recipient::new).toList(),
                message.getSubject(), message.getText());
        try {
            brevo.post().contentType(MediaType.APPLICATION_JSON).accept(MediaType.APPLICATION_JSON)
                    .body(email).retrieve().toBodilessEntity();
        } catch (RestClientException ex) {
            // A refused key, an unconfirmed sender address, the daily limit, or no connection.
            throw new MailSendException("Brevo did not accept the email: " + ex.getMessage(), ex);
        }
    }

    /** "ACMS <someone@example.org>" becomes the name and the address. */
    private static Contact sender(String from) {
        try {
            InternetAddress address = new InternetAddress(from);
            return new Contact(address.getPersonal() == null ? "ACMS" : address.getPersonal(), address.getAddress());
        } catch (AddressException ex) {
            throw new MailParseException("MAIL_FROM is not an email address", ex);
        }
    }

    private static SimpleClientHttpRequestFactory withTimeouts() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(TIMEOUT);
        factory.setReadTimeout(TIMEOUT);
        return factory;
    }
}
