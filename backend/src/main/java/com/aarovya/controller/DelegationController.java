package com.aarovya.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.dto.DelegationRequest;
import com.aarovya.dto.DelegationResponse;
import com.aarovya.dto.RevokeDelegationRequest;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.DelegationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@PreAuthorize("isAuthenticated()")
public class DelegationController {

	private final DelegationService delegationService;

	public DelegationController(DelegationService delegationService) {

		this.delegationService = delegationService;
	}

	// Grant delegation access
	@PostMapping("/patient-profiles/{patientProfileId}/delegations")
	@ResponseStatus(HttpStatus.CREATED)
	public DelegationResponse createDelegation(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody DelegationRequest request) {

		return delegationService.createDelegation(patientProfileId, userDetails.getUserId(), request);
	}

	// Get delegations granted by the patient
	@GetMapping("/patient-profiles/{patientProfileId}/delegations")
	public List<DelegationResponse> getPatientDelegations(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		return delegationService.getPatientDelegations(patientProfileId, userDetails.getUserId());
	}

	// Get delegations received by the logged-in user
	@GetMapping("/delegations/me")
	public List<DelegationResponse> getMyDelegations(@AuthenticationPrincipal CustomUserDetails userDetails) {

		return delegationService.getMyDelegations(userDetails.getUserId());
	}

	// Revoke delegation access
	@PostMapping("/delegations/{delegationId}/revoke")
	public DelegationResponse revokeDelegation(@PathVariable Long delegationId,
			@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody(required = false) RevokeDelegationRequest request) {

		if (request == null) {

			request = new RevokeDelegationRequest();
		}

		return delegationService.revokeDelegation(delegationId, userDetails.getUserId(), request);
	}
}