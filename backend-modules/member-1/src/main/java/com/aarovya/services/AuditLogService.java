package com.aarovya.services;

import org.springframework.data.domain.Page;

import com.aarovya.dto.AuditLogResponse;

public interface AuditLogService {

	void logSuccess(Long actorId, Long patientProfileId, String resourceType, Long resourceId, String action,
			String reason);

	void logDenied(Long actorId, Long patientProfileId, String resourceType, Long resourceId, String action,
			String reason);

	Page<AuditLogResponse> getPatientAccessHistory(Long patientProfileId, Long userId, int page, int size);
}