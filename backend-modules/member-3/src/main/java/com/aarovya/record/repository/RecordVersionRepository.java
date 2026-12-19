package com.aarovya.record.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.record.entity.RecordVersion;

public interface RecordVersionRepository extends JpaRepository<RecordVersion, Long> {

    Page<RecordVersion> findByRecordIdOrderByVersionNumberDesc(Long recordId, Pageable pageable);

    @Query("select coalesce(max(v.versionNumber), 0) from RecordVersion v where v.recordId = :recordId")
    int findHighestVersionNumber(@Param("recordId") Long recordId);
}
