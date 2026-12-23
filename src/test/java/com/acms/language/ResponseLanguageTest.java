package com.acms.language;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.startsWith;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.support.IntegrationTestBase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** The Accept-Language header of a request decides the language of the answer and of the email it causes. */
class ResponseLanguageTest extends IntegrationTestBase {

    private static final String NO_PERMISSION = "You do not have permission to perform this action.";

    @Test
    @DisplayName("Refused by the security rules (401, 403): in the caller's language, English when unknown or not given")
    void securityErrors() throws Exception {
        mockMvc.perform(get("/api/auth/me").header("Accept-Language", "fr"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value(startsWith("Vous devez vous connecter")));

        String token = bearer(login(createUser(unique("lang"), Role.FARMER, null, null).getUsername(), PASSWORD));
        MockHttpServletRequestBuilder forbidden = get("/api/audit-logs").header("Authorization", token);
        mockMvc.perform(forbidden).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(NO_PERMISSION));
        mockMvc.perform(get("/api/audit-logs").header("Authorization", token).header("Accept-Language", "de-DE,de"))
                .andExpect(jsonPath("$.message").value(NO_PERMISSION));
        mockMvc.perform(get("/api/audit-logs").header("Authorization", token).header("Accept-Language", "rw"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Ntufite uburenganzira bwo gukora iki gikorwa."));
    }

    @Test
    @DisplayName("Form errors: the general message and the message of the field are both translated")
    void validationErrors() throws Exception {
        mockMvc.perform(post("/api/auth/login").header("Accept-Language", "fr-RW,fr;q=0.9,en;q=0.5")
                        .contentType(MediaType.APPLICATION_JSON).content(json("username", "someone", "password", "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Certaines informations ne sont pas valides"))
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("password"))
                .andExpect(jsonPath("$.error.fieldErrors[0].message").value("Le mot de passe est obligatoire."));
    }

    @Test
    @DisplayName("A 409 about a username names the field, so the web app need not read the message")
    void conflictNamesTheField() throws Exception {
        AppUser admin = createUser(unique("admin"), Role.SYSTEM_ADMIN, null, null);
        mockMvc.perform(post("/api/users").header("Accept-Language", "rw")
                        .header("Authorization", bearer(login(admin.getUsername(), PASSWORD)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("username", admin.getUsername(), "email", unique("new") + "@example.test",
                                "role", "FINANCE_OFFICER")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Iri zina ry'ukoresha risanzwe rikoreshwa."))
                .andExpect(jsonPath("$.error.fieldErrors[0].field").value("username"));
    }

    @Test
    @DisplayName("The password reset email is in the language of the page where the link was asked")
    void emailLanguage() throws Exception {
        AppUser user = createUser(unique("lang"), Role.FARMER, null, null);
        mockMvc.perform(post("/api/auth/forgot-password").header("Accept-Language", "rw")
                        .contentType(MediaType.APPLICATION_JSON).content(json("email", user.getEmail())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value(startsWith("Niba hari konti")));

        ArgumentCaptor<SimpleMailMessage> email = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender, timeout(5000)).send(email.capture());
        assertThat(email.getValue().getSubject()).isEqualTo("Gusimbuza ijambo ry'ibanga rya ACMS");
        assertThat(email.getValue().getText()).startsWith("Muraho " + user.getUsername() + ",")
                .contains("mu minota 30", "http://localhost/reset-password?token=");
    }
}
