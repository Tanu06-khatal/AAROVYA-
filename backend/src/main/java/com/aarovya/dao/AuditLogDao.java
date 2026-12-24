package com.aarovya.dao;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.AuditLog;

@Repository
public interface AuditLogDao extends JpaRepository<AuditLog, Long> {

	Page<AuditLog> findByAction(String action, Pageable pageable);

    @org.springframework.data.jpa.repository.Query("SELECT a FROM AuditLog a WHERE a.patientProfile.patientProfileId = :patientId AND (substring(a.action, 1, 17) = 'EMERGENCY_ACCESS_' OR substring(a.action, 1, 13) = 'EMERGENCY_QR_')")
    Page<AuditLog> findEmergencyEvents(@org.springframework.data.repository.query.Param("patientId") Long patientId, Pageable pageable);

    Page<AuditLog> findByPatientProfile_PatientProfileIdOrderByCreatedAtDescAuditIdDesc(Long patientProfileId,
			Pageable pageable);
}