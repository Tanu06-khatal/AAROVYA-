package com.aarovya.ai.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import com.aarovya.ai.entity.AiJob;
import com.aarovya.ai.enums.*;

public interface AiJobRepository extends JpaRepository<AiJob, Long> {
    boolean existsByRecordVersionIdAndRequestedByAndTaskTypeAndStatusIn(Long recordVersionId,
            Long requestedBy, AiTaskType taskType, List<AiJobStatus> statuses);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select j from AiJob j where j.jobId = :id")
    Optional<AiJob> findByIdForUpdate(@Param("id") Long id);

    @Query("select j from AiJob j where j.status = :status and j.recordVersionId in "
            + "(select v.recordVersionId from RecordVersion v where v.recordId = :recordId)")
    List<AiJob> findForRecord(@Param("recordId") Long recordId, @Param("status") AiJobStatus status);
}
