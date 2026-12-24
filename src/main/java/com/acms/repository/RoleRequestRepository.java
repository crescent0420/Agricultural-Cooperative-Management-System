package com.acms.repository;

import com.acms.common.BaseRepository;
import com.acms.entity.RoleRequest;
import com.acms.enums.RoleRequestStatus;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;

public interface RoleRequestRepository extends BaseRepository<RoleRequest> {

    /** What the answer shows is loaded in the same query (no N+1). */
    @Override
    @EntityGraph(attributePaths = {"user.farmer", "district", "decidedBy"})
    Page<RoleRequest> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"user.farmer", "district", "decidedBy"})
    Page<RoleRequest> findByStatus(RoleRequestStatus status, Pageable pageable);

    Optional<RoleRequest> findFirstByUserIdOrderByIdDesc(Long userId);

    Optional<RoleRequest> findByUserIdAndStatus(Long userId, RoleRequestStatus status);
}
