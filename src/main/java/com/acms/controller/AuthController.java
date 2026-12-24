package com.acms.controller;

import com.acms.common.ApiResponse;
import com.acms.common.BaseController;
import com.acms.config.ApiTags;
import com.acms.dto.ChangeEmailRequest;
import com.acms.dto.ChangePasswordRequest;
import com.acms.dto.ChangeUsernameRequest;
import com.acms.dto.CurrentUserResponse;
import com.acms.dto.DemoLoginRequest;
import com.acms.dto.ForgotPasswordRequest;
import com.acms.dto.LoginRequest;
import com.acms.dto.LoginResponse;
import com.acms.dto.RegisterRequest;
import com.acms.dto.ResetPasswordRequest;
import com.acms.dto.UpdateAccountRequest;
import com.acms.enums.Role;
import com.acms.security.DemoReadOnlyFilter;
import com.acms.service.AccountOnboardingService;
import com.acms.service.AuthenticationService;
import com.acms.service.DemoLoginService;
import com.acms.service.EmailChangeService;
import com.acms.service.PasswordResetService;
import com.acms.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = ApiTags.AUTHENTICATION)
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController extends BaseController {

    private final AuthenticationService authenticationService;
    private final DemoLoginService demoLoginService;
    private final AccountOnboardingService onboardingService;
    private final PasswordResetService passwordResetService;
    private final EmailChangeService emailChangeService;
    private final UserService userService;

    @Operation(
            summary = "Log in and get an access token",
            description = """
                    Log in; returns the access token.

                    - **Access:** public, no token needed
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400, 401 wrong credentials, 422 email not verified,
                      429 too many wrong passwords (the Retry-After header says how many seconds to wait)
                    """)
    @SecurityRequirements
    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        return ok("Logged in", authenticationService.login(request, httpRequest.getRemoteAddr()));
    }

    @Operation(
            summary = "Roles a visitor can open in the demo",
            description = """
                    The roles of the "Open the demo as" buttons on the login page; an empty list when the demo is off
                    (`DEMO_LOGIN`).

                    - **Access:** public, no token needed
                    - **Success:** 200
                    """)
    @SecurityRequirements
    @GetMapping("/demo")
    public ApiResponse<List<Role>> demoRoles() {
        return ok(demoLoginService.roles());
    }

    @Operation(
            summary = "Open the demo as one role",
            description = """
                    Logs a visitor in as the seeded demo account of that role, without a password. The token can only
                    read: every change answers 403.

                    - **Access:** public, no token needed
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 no such role, 404 the demo is off or not open for this role
                    """)
    @SecurityRequirements
    @PostMapping("/demo")
    public ApiResponse<LoginResponse> openDemo(@Valid @RequestBody DemoLoginRequest request) {
        return ok("Logged in", demoLoginService.login(request.role()));
    }

    /** Public sign-up: the first account ever is System Administrator, later ones are FARMER. */
    @Operation(
            summary = "Register an account",
            description = """
                    Self-registration; the very first user becomes System Admin.

                    - **Access:** public, no token needed
                    - **Success:** 201
                    - **Errors** (besides 401/403): 400, 409 duplicate username/email
                    """)
    @SecurityRequirements
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> register(@Valid @RequestBody RegisterRequest request) {
        return message(onboardingService.register(request));
    }

    /** The link in the account email. GET, because the user clicks it in their mail program. */
    @Operation(
            summary = "Verify an email address",
            description = """
                    Email verification link (from the email).

                    - **Access:** public, no token needed
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 invalid/expired token
                    """)
    @SecurityRequirements
    @GetMapping("/verify-email")
    public ApiResponse<Void> verifyEmail(@RequestParam String token) {
        return message(onboardingService.verifyEmail(token));
    }

    /** Always the same answer, whether or not the address has an account. */
    @Operation(
            summary = "Ask for a password reset link",
            description = """
                    Forgot password: emails a link to choose a new password. The answer never says whether the
                    address has an account. The link works once, for 30 minutes; at most one email per account
                    every 2 minutes.

                    - **Access:** public, no token needed
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 invalid email address
                    """)
    @SecurityRequirements
    @PostMapping("/forgot-password")
    public ApiResponse<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return message(passwordResetService.requestLink(request));
    }

    @Operation(
            summary = "Choose a new password with the emailed link",
            description = """
                    Sets a new password with the token from the reset link. Every earlier access token of the
                    account stops working, and the email address counts as verified.

                    - **Access:** public, no token needed
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 invalid/used/expired link, weak or unchanged password
                    """)
    @SecurityRequirements
    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return message(passwordResetService.resetPassword(request));
    }

    /** Who does this token belong to? Works even while the password must still be changed. */
    @Operation(
            summary = "Current user, role and permissions",
            description = """
                    Who am I: account, role, district, permissions, and whether this is a visitor of the demo.

                    - **Access:** any logged-in user
                    - **Success:** 200
                    """)
    @GetMapping("/me")
    public ApiResponse<CurrentUserResponse> me(Authentication authentication) {
        CurrentUserResponse user = userService.getCurrentUser(currentUserId(authentication));
        return ok(DemoReadOnlyFilter.isDemo(authentication) ? user.asDemo() : user);
    }

    @Operation(
            summary = "Change your own profile",
            description = """
                    Sets the full name shown in the menu; an empty name removes it.

                    - **Access:** any logged-in user
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 name too long, 422 a farmer's name comes from the farmer record
                    """)
    @PatchMapping("/me")
    public ApiResponse<CurrentUserResponse> updateMe(@Valid @RequestBody UpdateAccountRequest request,
                                                     Authentication authentication) {
        return ok("Profile saved", userService.updateOwnAccount(currentUserId(authentication), request));
    }

    @Operation(
            summary = "Ask to change your own email address",
            description = """
                    Emails a confirmation link to the new address. The account keeps the old address until the link is
                    opened (`GET /api/auth/verify-email`); the link works once, for 24 hours.

                    - **Access:** any logged-in user, after replacing the one-time password
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 wrong current password / not an email address, 409 address in use,
                      429 a link was sent less than 2 minutes ago
                    """)
    @PostMapping("/me/email")
    public ApiResponse<Void> changeEmail(@Valid @RequestBody ChangeEmailRequest request,
                                         Authentication authentication) {
        return message(emailChangeService.request(currentUserId(authentication), request));
    }

    @Operation(
            summary = "Change your own username",
            description = """
                    Changes the username at once; the next login needs the new one. An open session goes on.

                    - **Access:** any logged-in user, after replacing the one-time password
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 wrong current password / not a valid username / the password
                      contains it, 409 username in use
                    """)
    @PostMapping("/me/username")
    public ApiResponse<CurrentUserResponse> changeUsername(@Valid @RequestBody ChangeUsernameRequest request,
                                                           Authentication authentication) {
        return ok(userService.changeOwnUsername(currentUserId(authentication), request));
    }

    /**
     * 204 No Content: success without a body (so no envelope either).
     * The current token stops working afterwards (its token version is increased): log in again.
     */
    @Operation(
            summary = "Change your password",
            description = """
                    Replace the (one-time) password; the current token stops working, so log in again.

                    - **Access:** any logged-in user
                    - **Success:** 204
                    - **Errors** (besides 401/403): 400 wrong current password / weak or unchanged password
                    """)
    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        userService.changePassword(currentUserId(authentication), request);
    }
}
