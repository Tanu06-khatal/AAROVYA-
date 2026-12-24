package com.aarovya.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.dto.PatientHistoryRequest;
import com.aarovya.dto.PatientHistoryResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.PatientHistoryService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@PreAuthorize("isAuthenticated()")
public class PatientHistoryController {

	private final PatientHistoryService patientHistoryService;

	public PatientHistoryController(PatientHistoryService patientHistoryService) {

		this.patientHistoryService = patientHistoryService;
	}

	// Get patient health history
	@GetMapping("/patient-profiles/{patientProfileId}/health-history")
	public Page<PatientHistoryResponse> getPatientHistory(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {

		return patientHistoryService.getPatientHistory(patientProfileId, userDetails.getUserId(), page, size);
	}

	// Add patient health history
	@PostMapping("/patient-profiles/{patientProfileId}/health-history")
	@ResponseStatus(HttpStatus.CREATED)
	public PatientHistoryResponse addPatientHistory(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody PatientHistoryRequest request) {

		return patientHistoryService.addPatientHistory(patientProfileId, userDetails.getUserId(), request);
	}

	// Correct an existing history record
	@PatchMapping("/health-history/{historyId}")
	@ResponseStatus(HttpStatus.CREATED)
	public PatientHistoryResponse correctPatientHistory(@PathVariable Long historyId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody PatientHistoryRequest request) {

		return patientHistoryService.correctPatientHistory(historyId, userDetails.getUserId(), request);
	}
}