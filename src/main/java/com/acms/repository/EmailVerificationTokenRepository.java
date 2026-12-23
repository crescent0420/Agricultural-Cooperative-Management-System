package com.acms.repository;

import com.acms.common.BaseRepository;
import com.acms.entity.EmailVerificationToken;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmailVerificationTokenRepository extends BaseRepository<EmailVerificationToken> {

    /** Row lock: if the link is clicked twice at once, the second click waits and then sees it as used. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @EntityGraph(attributePaths = "user")
    Optional<EmailVerificationToken> findByTokenHash(String tokenHash);

    /** Was this user sent a link to a new address after this moment? */
    boolean existsByUserIdAndNewEmailIsNotNullAndCreatedAtAfter(Long userId, Instant moment);

    /** Only the newest link to a new address works. The link that confirms the present address stays valid. */
    @Modifying
    @Query("""
            UPDATE EmailVerificationToken t SET t.usedAt = :now
            WHERE t.user.id = :userId AND t.usedAt IS NULL AND t.newEmail IS NOT NULL""")
    int invalidateUnusedEmailChanges(@Param("userId") Long userId, @Param("now") Instant now);

    /** Makes every still-unused link of this user unusable (called when a new link is sent). */
    @Modifying
    @Query("UPDATE EmailVerificationToken t SET t.usedAt = :now WHERE t.user.id = :userId AND t.usedAt IS NULL")
    int invalidateUnusedForUser(@Param("userId") Long userId, @Param("now") Instant now);
}
