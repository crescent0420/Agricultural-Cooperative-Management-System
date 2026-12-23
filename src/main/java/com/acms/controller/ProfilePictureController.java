package com.acms.controller;

import com.acms.common.ApiResponse;
import com.acms.common.BaseController;
import com.acms.config.ApiTags;
import com.acms.dto.CurrentUserResponse;
import com.acms.dto.UserResponse;
import com.acms.service.ProfilePictureService;
import com.acms.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Profile pictures: one's own under /api/auth/me, anybody's under /api/users for the administrator.
 * The GET answers are the picture itself, without the ApiResponse envelope.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProfilePictureController extends BaseController {

    private final ProfilePictureService pictureService;
    private final UserService userService;

    @Tag(name = ApiTags.AUTHENTICATION)
    @Operation(
            summary = "Your own profile picture",
            description = """
                    Your own profile picture, as a JPEG file.

                    - **Access:** any logged-in user
                    - **Success:** 200, image/jpeg
                    - **Errors** (besides 401/403): 404 no picture
                    """)
    @GetMapping(value = "/auth/me/picture", produces = MediaType.IMAGE_JPEG_VALUE)
    public byte[] own(Authentication authentication) {
        return pictureService.find(currentUserId(authentication));
    }

    @Tag(name = ApiTags.AUTHENTICATION)
    @Operation(
            summary = "Set your own profile picture",
            description = """
                    Replaces your profile picture with the uploaded file.

                    - **Access:** any logged-in user, after replacing the one-time password
                    - **Body:** multipart/form-data with one part named `picture`: a JPEG of at most 300 KB and 512 x 512 pixels
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 not a JPEG, damaged or too many pixels, 413 more than 300 KB
                    """)
    @PutMapping(value = "/auth/me/picture", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<CurrentUserResponse> saveOwn(@RequestPart MultipartFile picture,
                                                    Authentication authentication) throws IOException {
        Long userId = currentUserId(authentication);
        pictureService.save(userId, picture.getBytes(), userId);
        return ok("Profile picture saved", userService.getCurrentUser(userId));
    }

    @Tag(name = ApiTags.AUTHENTICATION)
    @Operation(
            summary = "Remove your own profile picture",
            description = """
                    Removes your profile picture; the web app then shows your initials.

                    - **Access:** any logged-in user, after replacing the one-time password
                    - **Success:** 200
                    """)
    @DeleteMapping("/auth/me/picture")
    public ApiResponse<CurrentUserResponse> removeOwn(Authentication authentication) {
        Long userId = currentUserId(authentication);
        pictureService.remove(userId, userId);
        return ok("Profile picture removed", userService.getCurrentUser(userId));
    }

    @Tag(name = ApiTags.USER_ADMINISTRATION)
    @Operation(
            summary = "A user's profile picture",
            description = """
                    A user's profile picture, as a JPEG file.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Success:** 200, image/jpeg
                    - **Errors** (besides 401/403): 404 no such user or no picture
                    """)
    @GetMapping(value = "/users/{id}/picture", produces = MediaType.IMAGE_JPEG_VALUE)
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public byte[] ofUser(@PathVariable Long id) {
        return pictureService.find(id);
    }

    @Tag(name = ApiTags.USER_ADMINISTRATION)
    @Operation(
            summary = "Set a user's profile picture",
            description = """
                    Replaces a user's profile picture with the uploaded file.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Body:** multipart/form-data with one part named `picture`: a JPEG of at most 300 KB and 512 x 512 pixels
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 not a JPEG, damaged or too many pixels, 404, 413 more than 300 KB
                    """)
    @PutMapping(value = "/users/{id}/picture", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public ApiResponse<UserResponse> saveOfUser(@PathVariable Long id, @RequestPart MultipartFile picture,
                                                Authentication authentication) throws IOException {
        pictureService.save(id, picture.getBytes(), currentUserId(authentication));
        return ok("Profile picture saved", userService.getUser(id));
    }

    @Tag(name = ApiTags.USER_ADMINISTRATION)
    @Operation(
            summary = "Remove a user's profile picture",
            description = """
                    Removes a user's profile picture; the web app then shows the initials.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Success:** 200
                    - **Errors** (besides 401/403): 404
                    """)
    @DeleteMapping("/users/{id}/picture")
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public ApiResponse<UserResponse> removeOfUser(@PathVariable Long id, Authentication authentication) {
        pictureService.remove(id, currentUserId(authentication));
        return ok("Profile picture removed", userService.getUser(id));
    }
}
