package com.acms.dto;

import com.acms.enums.Role;
import com.acms.security.Permission;
import java.util.List;

/** Answer of GET /api/auth/me: who this token belongs to, from the database right now. */
public record CurrentUserResponse(
        Long id,
        String username,
        String fullName,              // null until the user fills it in; a farmer's comes from the farmer record
        String email,
        Role role,
        boolean emailVerified,
        boolean mustChangePassword,
        Long districtId,
        Long farmerId,
        Long pictureId,               // null = no profile picture; another number = another picture
        List<Permission> permissions) {   // empty while the one-time password must still be changed
}
