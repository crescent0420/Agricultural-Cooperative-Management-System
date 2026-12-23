package com.acms.service;

import com.acms.common.BaseService;
import com.acms.entity.AppUser;
import com.acms.entity.ProfilePicture;
import com.acms.enums.AuditEventType;
import com.acms.exception.BadRequestException;
import com.acms.exception.ResourceNotFoundException;
import com.acms.repository.AppUserRepository;
import com.acms.repository.ProfilePictureRepository;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Iterator;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Profile pictures. The web app makes every picture a small square JPEG before it sends it; this service checks
 * that what arrives really is one. The size in bytes is limited in application.properties.
 */
@Service
@RequiredArgsConstructor
public class ProfilePictureService extends BaseService {

    private static final int MAX_SIDE = 512;   // pixels

    private final AppUserRepository appUserRepository;
    private final ProfilePictureRepository pictureRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public byte[] find(Long userId) {
        ProfilePicture picture = findUser(userId).getPicture();
        if (picture == null) {
            throw new ResourceNotFoundException("This account has no profile picture.");
        }
        return picture.getContent();
    }

    /** The actor is the user themselves or an administrator; SecurityConfig decides who may call which address. */
    @Transactional
    public void save(Long userId, byte[] content, Long actorUserId) {
        AppUser actor = findActor(actorUserId);
        AppUser user = findUser(userId);
        checkIsSmallJpeg(content);
        replace(user, pictureRepository.save(new ProfilePicture(content)));
        auditLogService.recordInCurrentTransaction(AuditEventType.PROFILE_PICTURE_CHANGED, true,
                actor.getId(), actor.getUsername(), "USER", user.getId(), "Profile picture changed", null);
    }

    /** Removing a picture that is not there is fine: the result is the same. */
    @Transactional
    public void remove(Long userId, Long actorUserId) {
        AppUser actor = findActor(actorUserId);
        AppUser user = findUser(userId);
        if (user.getPicture() == null) {
            return;
        }
        replace(user, null);
        auditLogService.recordInCurrentTransaction(AuditEventType.PROFILE_PICTURE_REMOVED, true,
                actor.getId(), actor.getUsername(), "USER", user.getId(), "Profile picture removed", null);
    }

    private void replace(AppUser user, ProfilePicture picture) {
        ProfilePicture previous = user.getPicture();
        user.changePicture(picture);
        appUserRepository.saveAndFlush(user);   // first let go of the old row, then delete it
        if (previous != null) {
            pictureRepository.delete(previous);
        }
    }

    /**
     * The name and type a browser sends with a file can say anything, so the bytes themselves are read. The width
     * and height come from the start of the file: a huge picture is refused before it takes any memory.
     */
    private static void checkIsSmallJpeg(byte[] content) {
        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(content))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            ImageReader reader = readers.hasNext() ? readers.next() : null;
            if (reader == null || !"JPEG".equalsIgnoreCase(reader.getFormatName())) {
                throw new BadRequestException("The profile picture must be a JPEG picture.");
            }
            try {
                reader.setInput(input);
                if (reader.getWidth(0) > MAX_SIDE || reader.getHeight(0) > MAX_SIDE) {
                    throw new BadRequestException("The profile picture can be at most {0} pixels wide and high.",
                            MAX_SIDE);
                }
                reader.read(0);   // a damaged file fails here
            } finally {
                reader.dispose();
            }
        } catch (IOException | RuntimeException ex) {
            if (ex instanceof BadRequestException refused) {
                throw refused;
            }
            throw new BadRequestException("The picture could not be read. Choose another one.");
        }
    }

    private AppUser findActor(Long actorUserId) {
        AppUser actor = findUser(actorUserId);
        if (actor.isMustChangePassword()) {
            throw new AccessDeniedException("The one-time password must be replaced first.");
        }
        return actor;
    }

    private AppUser findUser(Long userId) {
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
