package com.acms.mail;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

import com.acms.security.SecureTokens;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.mail.autoconfigure.MailSenderAutoConfiguration;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

/** Unit tests: the network is replaced, so no email is ever sent. */
class BrevoMailSenderTest {

    private final String key = SecureTokens.temporaryPassword();
    private final RestClient.Builder builder = RestClient.builder();
    private final MockRestServiceServer brevo = MockRestServiceServer.bindTo(builder).build();
    private final BrevoMailSender sender = new BrevoMailSender(builder, key);

    private final ApplicationContextRunner application = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(MailSenderAutoConfiguration.class))
            .withUserConfiguration(BrevoMailSender.class);

    private static SimpleMailMessage email() {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("ACMS <sender@example.test>");
        message.setTo("farmer@example.test");
        message.setSubject("Your ACMS account");
        message.setText("Muraho,\nwelcome");
        return message;
    }

    @Test
    @DisplayName("An email goes to Brevo with the key, the sender's name, and the text")
    void sendsTheEmail() {
        brevo.expect(requestTo("https://api.brevo.com/v3/smtp/email"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("api-key", key))
                .andExpect(content().json("""
                        {"sender": {"name": "ACMS", "email": "sender@example.test"},
                         "to": [{"email": "farmer@example.test"}],
                         "subject": "Your ACMS account",
                         "textContent": "Muraho,\\nwelcome"}"""))
                .andRespond(withStatus(HttpStatus.CREATED));

        sender.send(email());

        brevo.verify();
    }

    @Test
    @DisplayName("A refusal by Brevo is a MailException, which AccountEmailSender already handles")
    void aRefusalIsAMailException() {
        brevo.expect(requestTo("https://api.brevo.com/v3/smtp/email"))
                .andRespond(withStatus(HttpStatus.UNAUTHORIZED));

        assertThatThrownBy(() -> sender.send(email()))
                .isInstanceOf(MailException.class)
                .hasMessageContaining("401")
                .hasMessageNotContaining(key);
    }

    @Test
    @DisplayName("With a Brevo key the application uses Brevo; without one, or with an empty one, SMTP")
    void theKeyDecides() {
        application.withPropertyValues("spring.mail.host=localhost", "acms.mail.brevo-api-key=" + key)
                .run(context -> assertThat(context).getBean(MailSender.class).isInstanceOf(BrevoMailSender.class));
        application.withPropertyValues("spring.mail.host=localhost", "acms.mail.brevo-api-key=")
                .run(context -> assertThat(context).getBean(MailSender.class).isInstanceOf(JavaMailSender.class));
    }
}
