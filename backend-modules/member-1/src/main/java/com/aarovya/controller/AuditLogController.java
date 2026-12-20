package com.aarovya.controller;

import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.dto.AuditLogResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.AuditLogService;

@RestController
@RequestMapping("/api/patient-profiles")
@PreAuthorize("isAuthenticated()")
public class AuditLogController {

	private final AuditLogService auditLogService;

	public AuditLogController(AuditLogService auditLogService) {

		this.auditLogService = auditLogService;
	}

	@GetMapping("/{patientProfileId}/access-history")
	public Page<AuditLogResponse> getPatientAccessHistory(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {

		return auditLogService.getPatientAccessHistory(patientProfileId, userDetails.getUserId(), page, size);
	}
}