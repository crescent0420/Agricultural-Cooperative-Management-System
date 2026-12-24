package com.acms.dto;

import com.acms.entity.DemoLink;
import java.time.Instant;

/** token is only there in the answer that creates the link: the system keeps no copy of it. */
public record DemoLinkResponse(
        Long id,
        String label,
        String token,
        Instant createdAt,
        String createdBy,
        Instant expiresAt,
        Instant turnedOffAt,
        boolean working,
        int timesOpened,
        Instant lastOpenedAt) {

    public static DemoLinkResponse from(DemoLink link, Instant now) {
        return withToken(link, null, now);
    }

    public static DemoLinkResponse withToken(DemoLink link, String token, Instant now) {
        return new DemoLinkResponse(link.getId(), link.getLabel(), token, link.getCreatedAt(),
                link.getCreatedBy().getUsername(), link.getExpiresAt(), link.getTurnedOffAt(), link.isUsable(now),
                link.getTimesOpened(), link.getLastOpenedAt());
    }
}
