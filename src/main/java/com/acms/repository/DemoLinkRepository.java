package com.acms.repository;

import com.acms.common.BaseRepository;
import com.acms.entity.DemoLink;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DemoLinkRepository extends BaseRepository<DemoLink> {

    /** The administrator who made the link is loaded in the same query (no N+1). */
    @Override
    @EntityGraph(attributePaths = "createdBy")
    Page<DemoLink> findAll(Pageable pageable);

    Optional<DemoLink> findByTokenHash(String tokenHash);

    @Modifying
    @Query("UPDATE DemoLink l SET l.timesOpened = l.timesOpened + 1, l.lastOpenedAt = :now WHERE l.id = :id")
    void countOpening(@Param("id") Long id, @Param("now") Instant now);
}
