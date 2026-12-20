package com.aarovya.dao;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.AuditLog;

@Repository
public interface AuditLogDao extends JpaRepository<AuditLog, Long> {

	Page<AuditLog> findByPatientProfile_PatientProfileIdOrderByCreatedAtDescAuditIdDesc(Long patientProfileId,
			Pageable pageable);
}