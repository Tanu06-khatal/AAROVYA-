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

import com.aarovya.dto.DependentRequest;
import com.aarovya.dto.PatientRelationshipResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.PatientRelationshipService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/patient-profiles")
@PreAuthorize("isAuthenticated()")
public class PatientRelationshipController {

	private final PatientRelationshipService patientRelationshipService;

	public PatientRelationshipController(PatientRelationshipService patientRelationshipService) {

		this.patientRelationshipService = patientRelationshipService;
	}

	// Create a dependent patient profile
	@PostMapping("/{patientProfileId}/dependents")
	@ResponseStatus(HttpStatus.CREATED)
	@PreAuthorize("hasRole('PATIENT')")
	public PatientRelationshipResponse createDependent(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody DependentRequest request) {

		return patientRelationshipService.createDependent(patientProfileId, userDetails.getUserId(), request);
	}

	// Get relationships associated with a patient
	@GetMapping("/{patientProfileId}/relationships")
	public List<PatientRelationshipResponse> getPatientRelationships(@PathVariable Long patientProfileId,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		return patientRelationshipService.getPatientRelationships(patientProfileId, userDetails.getUserId());
	}

	// Get the logged-in user's dependent relationships
	@GetMapping("/me/dependents")
	public List<PatientRelationshipResponse> getMyDependents(@AuthenticationPrincipal CustomUserDetails userDetails) {

		return patientRelationshipService.getMyDependents(userDetails.getUserId());
	}

    @PostMapping("/relationships/{relationshipId}/decision")
    @PreAuthorize("hasRole('ADMIN') and @sharedRecordIntegration.hasCurrentMfa(principal.userId)")
    public PatientRelationshipResponse decide(@PathVariable Long relationshipId,
            @AuthenticationPrincipal CustomUserDetails reviewer, @Valid @RequestBody RelationshipDecision request) {
        return patientRelationshipService.decide(relationshipId, reviewer.getUserId(), request.verified());
    }

    public record RelationshipDecision(@NotNull Boolean verified) {}
}