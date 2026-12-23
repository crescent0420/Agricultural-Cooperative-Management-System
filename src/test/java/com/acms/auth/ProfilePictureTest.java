package com.acms.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.acms.entity.AppUser;
import com.acms.enums.Role;
import com.acms.support.IntegrationTestBase;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Arrays;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.ResultActions;

/** Profile pictures: one's own, and a user's by the administrator. */
class ProfilePictureTest extends IntegrationTestBase {

    private static final String OWN = "/api/auth/me/picture";

    private static byte[] picture(String format, int side) throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(side, side, BufferedImage.TYPE_INT_RGB), format, bytes);
        return bytes.toByteArray();
    }

    private ResultActions put(String url, String token, byte[] bytes) throws Exception {
        return mockMvc.perform(multipart(HttpMethod.PUT, url)
                .file(new MockMultipartFile("picture", "me.jpg", "image/jpeg", bytes))
                .header("Authorization", bearer(token)));
    }

    private int storedPictures() {
        return new JdbcTemplate(dataSource).queryForObject("SELECT count(*) FROM profile_pictures", Integer.class);
    }

    @Test
    @DisplayName("A user sets, replaces and removes their own picture; no old picture is left in the database")
    void ownPicture() throws Exception {
        AppUser user = createUser(unique("pic"), Role.FARMER, null, null);
        String token = login(user.getUsername(), PASSWORD);
        int before = storedPictures();
        mockMvc.perform(get(OWN).header("Authorization", bearer(token))).andExpect(status().isNotFound());

        byte[] first = picture("jpg", 256);
        put(OWN, token, first).andExpect(status().isOk()).andExpect(jsonPath("$.data.pictureId").isNumber());
        mockMvc.perform(get(OWN).header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/jpeg"))
                .andExpect(content().bytes(first));

        byte[] second = picture("jpg", 128);
        put(OWN, token, second).andExpect(status().isOk());
        mockMvc.perform(get(OWN).header("Authorization", bearer(token))).andExpect(content().bytes(second));
        assertThat(storedPictures()).isEqualTo(before + 1);

        mockMvc.perform(delete(OWN).header("Authorization", bearer(token)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.pictureId").isEmpty());
        mockMvc.perform(delete(OWN).header("Authorization", bearer(token))).andExpect(status().isOk());
        assertThat(storedPictures()).isEqualTo(before);
    }

    @Test
    @DisplayName("Only a real, small JPEG is accepted, whatever name and type the file claims to have")
    void refusesOtherFiles() throws Exception {
        String token = login(createUser(unique("pic"), Role.FARMER, null, null).getUsername(), PASSWORD);

        put(OWN, token, "<script>not a picture</script>".getBytes()).andExpect(status().isBadRequest());
        put(OWN, token, new byte[0]).andExpect(status().isBadRequest());
        put(OWN, token, picture("png", 100)).andExpect(status().isBadRequest());
        put(OWN, token, picture("jpg", 513)).andExpect(status().isBadRequest());
        put(OWN, token, Arrays.copyOf(picture("jpg", 256), 300)).andExpect(status().isBadRequest());
        mockMvc.perform(get(OWN).header("Authorization", bearer(token))).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("The administrator sees, sets and removes a user's picture, and the audit log says who did it")
    void administratorManagesPictures() throws Exception {
        AppUser admin = createUser(unique("admin"), Role.SYSTEM_ADMIN, null, null);
        AppUser user = createUser(unique("pic"), Role.FARMER, null, null);
        String token = login(admin.getUsername(), PASSWORD);
        String url = "/api/users/" + user.getId() + "/picture";
        byte[] bytes = picture("jpg", 64);

        put(url, token, bytes).andExpect(status().isOk()).andExpect(jsonPath("$.data.pictureId").isNumber());
        mockMvc.perform(get(url).header("Authorization", bearer(token))).andExpect(content().bytes(bytes));
        mockMvc.perform(delete(url).header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.data.pictureId").isEmpty());

        assertThat(new JdbcTemplate(dataSource).queryForList(
                "SELECT event_type FROM audit_log WHERE actor_user_id = ? AND target_id = ? ORDER BY id",
                String.class, admin.getId(), user.getId()))
                .containsExactly("PROFILE_PICTURE_CHANGED", "PROFILE_PICTURE_REMOVED");
    }

    @Test
    @DisplayName("Nobody else reaches a user's picture, and a one-time password must be replaced first")
    void accessRules() throws Exception {
        AppUser user = createUser(unique("pic"), Role.FARMER, null, null);
        String registrar = login(createUser(unique("reg"), Role.UNION_REGISTRAR, null, null).getUsername(), PASSWORD);
        String url = "/api/users/" + user.getId() + "/picture";
        mockMvc.perform(get(OWN)).andExpect(status().isUnauthorized());
        mockMvc.perform(get(url).header("Authorization", bearer(registrar))).andExpect(status().isForbidden());
        put(url, registrar, picture("jpg", 64)).andExpect(status().isForbidden());
        mockMvc.perform(delete(url).header("Authorization", bearer(registrar))).andExpect(status().isForbidden());

        user.resetToTemporaryPassword(passwordEncoder.encode(PASSWORD));
        appUserRepository.save(user);
        put(OWN, login(user.getUsername(), PASSWORD), picture("jpg", 64)).andExpect(status().isForbidden());
    }
}
