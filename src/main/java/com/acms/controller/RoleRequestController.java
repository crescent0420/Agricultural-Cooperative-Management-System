package com.acms.controller;

import com.acms.common.ApiResponse;
import com.acms.common.BaseController;
import com.acms.common.PagedResponse;
import com.acms.config.ApiTags;
import com.acms.dto.ApproveRoleRequest;
import com.acms.dto.AskForRoleRequest;
import com.acms.dto.DenyRoleRequest;
import com.acms.dto.RoleRequestResponse;
import com.acms.enums.RoleRequestStatus;
import com.acms.service.RoleRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = ApiTags.USER_ADMINISTRATION)
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RoleRequestController extends BaseController {

    private final RoleRequestService roleRequestService;

    @Operation(
            summary = "Your newest role request",
            description = """
                    Your newest request for another role, with the decision; there is no `data` when you never asked.

                    - **Access:** any logged-in user
                    - **Success:** 200
                    """)
    @GetMapping("/auth/me/role-request")
    public ApiResponse<RoleRequestResponse> mine(Authentication authentication) {
        return ok(roleRequestService.latestOf(currentUserId(authentication)));
    }

    @Operation(
            summary = "Ask for another role",
            description = """
                    Asks the administrators for another role (or the same role in another district), with a reason.
                    Nothing changes until one of them approves. At most one request waits at a time.

                    - **Access:** any logged-in user, after replacing the one-time password
                    - **Success:** 201
                    - **Errors** (besides 401/403): 400 no reason / district does not fit the role, 404 no such district,
                      409 a request is already waiting / you already have this role
                    """)
    @PostMapping("/auth/me/role-request")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RoleRequestResponse> ask(@Valid @RequestBody AskForRoleRequest request,
                                                Authentication authentication) {
        return created(roleRequestService.ask(currentUserId(authentication), request));
    }

    @Operation(
            summary = "Cancel your role request",
            description = """
                    Cancels your own request while it still waits.

                    - **Access:** any logged-in user
                    - **Success:** 200
                    - **Errors** (besides 401/403): 404 nothing waits
                    """)
    @DeleteMapping("/auth/me/role-request")
    public ApiResponse<RoleRequestResponse> cancel(Authentication authentication) {
        return ok(roleRequestService.cancel(currentUserId(authentication)));
    }

    @Operation(
            summary = "List role requests",
            description = """
                    Requests of users for another role; `status` (PENDING, APPROVED, DENIED, CANCELLED) is optional.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Paged:** `page` (from 0), `size` (1-100, default 20), `sortBy` (one of id, createdAt; default createdAt), `direction` (asc or desc; default desc)
                    - **Success:** 200
                    """)
    @GetMapping("/role-requests")
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public ApiResponse<PagedResponse<RoleRequestResponse>> list(
            @RequestParam(required = false) RoleRequestStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ok(roleRequestService.findAll(status, page, size, sortBy, direction));
    }

    @Operation(
            summary = "Approve a role request",
            description = """
                    Gives the user the role they asked for, attached to a district or farmer by the same rules as
                    `PATCH /api/users/{id}/role`. The user is told by email.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 district/farmer does not fit the role, 404, 409 already decided / own request / farmer already has an account
                    """)
    @PostMapping("/role-requests/{id}/approve")
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public ApiResponse<RoleRequestResponse> approve(@PathVariable Long id, @RequestBody ApproveRoleRequest decision,
                                                    Authentication authentication) {
        return ok(roleRequestService.approve(id, decision, currentUserId(authentication)));
    }

    @Operation(
            summary = "Deny a role request",
            description = """
                    Denies the request with a reason, which the user sees and gets by email. The role stays the same.

                    - **Permission:** `USER_MANAGE` (Admin)
                    - **Success:** 200
                    - **Errors** (besides 401/403): 400 no reason, 404, 409 already decided / own request
                    """)
    @PostMapping("/role-requests/{id}/deny")
    @PreAuthorize("hasAuthority('USER_MANAGE')")
    public ApiResponse<RoleRequestResponse> deny(@PathVariable Long id, @Valid @RequestBody DenyRoleRequest decision,
                                                 Authentication authentication) {
        return ok(roleRequestService.deny(id, decision, currentUserId(authentication)));
    }
}
