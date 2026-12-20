package com.aarovya.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.dto.PatientProfileRequest;
import com.aarovya.dto.PatientProfileResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.PatientProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/patient-profiles")
public class PatientProfileController {

	private final PatientProfileService patientProfileService;

	public PatientProfileController(PatientProfileService patientProfileService) {

		this.patientProfileService = patientProfileService;
	}

	// Create the logged-in patient's profile
	@PostMapping("/me")
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasRole('PATIENT')")
	public PatientProfileResponse createMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody PatientProfileRequest request) {

		return patientProfileService.createProfile(userDetails.getUserId(), request);
	}

	// Get the logged-in patient's own profile
	@GetMapping("/me")
	@PreAuthorize("hasRole('PATIENT')")
	public PatientProfileResponse getMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {

		return patientProfileService.getMyProfile(userDetails.getUserId());
	}

	// Update the logged-in patient's own profile
	@PutMapping("/me")
	@PreAuthorize("hasRole('PATIENT')")
	public PatientProfileResponse updateMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody PatientProfileRequest request) {

		return patientProfileService.updateMyProfile(userDetails.getUserId(), request);
	}

	// Get an authorized patient profile by profile ID
	@GetMapping("/{profileId}")
	@PreAuthorize("isAuthenticated()")
	public PatientProfileResponse getProfileById(@PathVariable Long profileId,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		return patientProfileService.getProfileById(profileId, userDetails.getUserId());
	}

	@PutMapping("/{profileId}")
	@PreAuthorize("isAuthenticated()")
	public PatientProfileResponse updateProfileById(@PathVariable Long profileId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody PatientProfileRequest request) {

		return patientProfileService.updateProfileById(profileId, userDetails.getUserId(), request);
	}
}