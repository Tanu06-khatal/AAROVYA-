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

import com.aarovya.entities.PatientProfile;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.PatientProfileService;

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
    public PatientProfile createMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody PatientProfile request) {

        PatientProfile profile = 
                patientProfileService.createProfile(userDetails.getUserId(), request);

        return profile;
    }

    // Get the logged-in patient's own profile
    @GetMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public PatientProfile getMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        PatientProfile profile = patientProfileService.getMyProfile(userDetails.getUserId());

        return profile;
    }

    // Update the logged-in patient's own profile
    @PutMapping("/me")
    @PreAuthorize("hasRole('PATIENT')")
    public PatientProfile updateMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody PatientProfile request) {

        PatientProfile profile = patientProfileService.updateMyProfile(userDetails.getUserId(), request);

        return profile;
    }

    // ADMIN can view a patient profile by profile ID
    @GetMapping("/{profileId}")
    @PreAuthorize("hasRole('ADMIN')")
    public PatientProfile getProfileById(@PathVariable Long profileId) {

        PatientProfile profile= patientProfileService.getProfileById(profileId);
        return profile;
    }
}