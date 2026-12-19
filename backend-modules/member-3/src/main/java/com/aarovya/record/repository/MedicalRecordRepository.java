package com.aarovya.record.repository;

import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.record.entity.MedicalRecord;

import jakarta.persistence.LockModeType;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {

    Slice<MedicalRecord> findByPatientIdOrderByRecordDateDescRecordIdDesc(Long patientId, Pageable pageable);

    Slice<MedicalRecord> findByPatientIdAndRecordTypeOrderByRecordDateDescRecordIdDesc(Long patientId,
            String recordType, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from MedicalRecord r where r.recordId = :recordId")
    Optional<MedicalRecord> findByIdForUpdate(@Param("recordId") Long recordId);
}
