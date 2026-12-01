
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

import com.aarovya.entities.LaboratoryProfile;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.LaboratoryProfileService;

@RestController
@RequestMapping("/api/laboratory-profiles")
public class LaboratoryProfileController {

    private final LaboratoryProfileService laboratoryProfileService;

    public LaboratoryProfileController(
            LaboratoryProfileService laboratoryProfileService) {
        this.laboratoryProfileService = laboratoryProfileService;
    }

    // Create the logged-in laboratory's profile
    @PostMapping("/me")
    @PreAuthorize("hasRole('LABORATORY')")
    public LaboratoryProfile createProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody LaboratoryProfile request) {

        LaboratoryProfile profile =
                laboratoryProfileService.createProfile(
                        userDetails.getUserId(), request);

        return profile;
    }

    // Get the logged-in laboratory's own profile
    @GetMapping("/me")
    @PreAuthorize("hasRole('LABORATORY')")
    public LaboratoryProfile getMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        LaboratoryProfile profile =
                laboratoryProfileService.getMyProfile(
                        userDetails.getUserId());

        return profile;
    }

    // Update the logged-in laboratory's own profile
    @PutMapping("/me")
    @PreAuthorize("hasRole('LABORATORY')")
    public LaboratoryProfile updateMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody LaboratoryProfile request) {

        LaboratoryProfile profile =
                laboratoryProfileService.updateMyProfile(
                        userDetails.getUserId(), request);

        return profile;
    }

    // ADMIN can view a laboratory profile by profile ID
    @GetMapping("/{profileId}")
    @PreAuthorize("hasRole('ADMIN')")
    public LaboratoryProfile getProfileById(
            @PathVariable Long profileId) {

        LaboratoryProfile profile =
                laboratoryProfileService.getProfileById(profileId);

        return profile;
    }
}
