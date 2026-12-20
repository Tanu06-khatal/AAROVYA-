package com.aarovya.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.aarovya.dto.ConsentRequest;
import com.aarovya.dto.ConsentResponse;
import com.aarovya.dto.ConsentEventResponse;
import com.aarovya.dto.RevokeConsentRequest;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.ConsentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@PreAuthorize("isAuthenticated()")
public class ConsentController {

	private final ConsentService consentService;

	public ConsentController(ConsentService consentService) {

		this.consentService = consentService;
	}

	@PostMapping("/patient-profiles/{patientProfileId}/consents")
	public ResponseEntity<ConsentResponse> createConsent(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody ConsentRequest request) {

		ConsentResponse response = consentService.createConsent(patientProfileId, userDetails.getUserId(), request);

		return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@GetMapping("/patient-profiles/{patientProfileId}/consents")
	public ResponseEntity<List<ConsentResponse>> getPatientConsents(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		List<ConsentResponse> responses = consentService.getPatientConsents(patientProfileId, userDetails.getUserId());

		return ResponseEntity.ok(responses);
	}

	@GetMapping("/consents/{consentId}")
	public ResponseEntity<ConsentResponse> getConsentById(@PathVariable Long consentId,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		ConsentResponse response = consentService.getConsentById(consentId, userDetails.getUserId());

		return ResponseEntity.ok(response);
	}

	@GetMapping("/consents/me/received")
	public ResponseEntity<List<ConsentResponse>> getMyReceivedConsents(
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		List<ConsentResponse> responses = consentService.getMyReceivedConsents(userDetails.getUserId());

		return ResponseEntity.ok(responses);
	}

	@PostMapping("/consents/{consentId}/revoke")
	public ResponseEntity<ConsentResponse> revokeConsent(@PathVariable Long consentId,
			@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody(required = false) RevokeConsentRequest request) {

		if (request == null) {

			request = new RevokeConsentRequest();
		}

		ConsentResponse response = consentService.revokeConsent(consentId, userDetails.getUserId(), request);

		return ResponseEntity.ok(response);
	}

	@GetMapping("/consents/{consentId}/events")
	public ResponseEntity<List<ConsentEventResponse>> getConsentEvents(@PathVariable Long consentId,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		List<ConsentEventResponse> responses = consentService.getConsentEvents(consentId, userDetails.getUserId());

		return ResponseEntity.ok(responses);
	}
}