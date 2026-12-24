package com.acms.controller;

import com.acms.common.ApiResponse;
import com.acms.common.BaseController;
import com.acms.common.PagedResponse;
import com.acms.config.ApiTags;
import com.acms.dto.CreateDemoLinkRequest;
import com.acms.dto.DemoLinkResponse;
import com.acms.dto.DemoLoginRequest;
import com.acms.dto.LoginResponse;
import com.acms.enums.Role;
import com.acms.service.DemoLinkService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Demo links: an administrator makes them, a visitor opens the demo with one (BR-33). */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DemoLinkController extends BaseController {

    private final DemoLinkService demoLinkService;

    @Tag(name = ApiTags.AUTHENTICATION)
    @Operation(
            summary = "Roles a demo link opens",
            description = """
                    The roles a visitor with this link can choose from. Without a working link there is no demo.

                    - **Access:** public, no token needed; `token` is the one from the demo link
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 the link is wrong, has ended or was turned off
                    """)
    @SecurityRequirements
    @GetMapping("/auth/demo")
    public ApiResponse<List<Role>> roles(@RequestParam String token) {
        return ok(demoLinkService.rolesFor(token));
    }

    @Tag(name = ApiTags.AUTHENTICATION)
    @Operation(
            summary = "Open the demo with a link",
            description = """
                    Logs a visitor in as the seeded demo account of one role, without a password. The access token can
                    only read (every change answers 403) and stops working together with the link.

                    - **Access:** public, no token needed; `token` is the one from the demo link
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 the link is wrong, has ended or was turned off / no such role,
                      404 the demo is not open for this role
                    """)
    @SecurityRequirements
    @PostMapping("/auth/demo")
    public ApiResponse<LoginResponse> open(@Valid @RequestBody DemoLoginRequest request) {
        return ok("Logged in", demoLinkService.open(request.token(), request.role()));
    }

    @Tag(name = ApiTags.USER_ADMINISTRATION)
    @Operation(
            summary = "List demo links",
            description = """
                    Every demo link, working or not, with how often it was opened. The link itself is not in the answer.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Paged:** `page` (from 0), `size` (1-100, default 20), `sortBy` (one of id, createdAt, expiresAt; default createdAt), `direction` (asc or desc; default desc)
                    - **Success:** 200
                    """)
    @GetMapping("/demo-links")
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public ApiResponse<PagedResponse<DemoLinkResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ok(demoLinkService.findAll(page, size, sortBy, direction));
    }

    @Tag(name = ApiTags.USER_ADMINISTRATION)
    @Operation(
            summary = "Make a demo link",
            description = """
                    Makes a link that opens the demo for 1 to 30 days. Its `token` is only in this answer: the web app's
                    page is `/demo?token=...`. Whoever has the link can look at everything the demo roles see.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Success:** 201
                    - **Errors** (besides 401/403): 400 no label / not 1 to 30 days, 422 no demo accounts in this system
                    """)
    @PostMapping("/demo-links")
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<DemoLinkResponse> create(@Valid @RequestBody CreateDemoLinkRequest request,
                                                Authentication authentication) {
        return created(demoLinkService.create(request, currentUserId(authentication)));
    }

    @Tag(name = ApiTags.USER_ADMINISTRATION)
    @Operation(
            summary = "Turn a demo link off",
            description = """
                    The link stops working at once, also for visitors who are looking around at that moment.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Success:** 200
                    - **Errors** (besides 401/403): 404, 409 the link has already stopped working
                    """)
    @PostMapping("/demo-links/{id}/turn-off")
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public ApiResponse<DemoLinkResponse> turnOff(@PathVariable Long id, Authentication authentication) {
        return ok(demoLinkService.turnOff(id, currentUserId(authentication)));
    }
}
