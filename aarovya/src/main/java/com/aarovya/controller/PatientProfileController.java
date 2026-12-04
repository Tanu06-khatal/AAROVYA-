
package com.aarovya.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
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
    @PreAuthorize("hasRole('PATIENT')")
    public PatientProfileResponse createMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails,@Valid @RequestBody PatientProfileRequest request) {
        PatientProfileResponse response = patientProfileService.createProfile(userDetails.getUserId(), request);
        return response;
    }

    // Get the logged-in patient's own profile
    @GetMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public PatientProfileResponse getMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {
        PatientProfileResponse response = patientProfileService.getMyProfile(userDetails.getUserId());
        return response;
    }

    // Update the logged-in patient's own profile
    @PutMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public PatientProfileResponse updateMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody PatientProfileRequest request) {

        PatientProfileResponse response =
                patientProfileService.updateMyProfile(
                        userDetails.getUserId(), request);

        return response;
    }

    // ADMIN can view a patient profile by profile ID
    @GetMapping("/{profileId}")
    @PreAuthorize("hasRole('ADMIN')")
    public PatientProfileResponse getProfileById(@PathVariable Long profileId) {
        PatientProfileResponse response = patientProfileService.getProfileById(profileId);
        return response;
    }
}
