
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

import com.aarovya.dto.LaboratoryProfileRequest;
import com.aarovya.dto.LaboratoryProfileResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.LaboratoryProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/laboratory-profiles")
public class LaboratoryProfileController {

    private final LaboratoryProfileService laboratoryProfileService;

    public LaboratoryProfileController(LaboratoryProfileService laboratoryProfileService) {
        this.laboratoryProfileService = laboratoryProfileService;
    }


    @PostMapping("/me")
    @PreAuthorize("hasRole('LABORATORY')")
    public LaboratoryProfileResponse createProfile(@AuthenticationPrincipal CustomUserDetails userDetails,@Valid @RequestBody LaboratoryProfileRequest request) {
        LaboratoryProfileResponse response = laboratoryProfileService.createProfile(userDetails.getUserId(), request);
        return response;
    }

    
    @GetMapping("/me")
    @PreAuthorize("hasRole('LABORATORY')")
    public LaboratoryProfileResponse getMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {
        LaboratoryProfileResponse response = laboratoryProfileService.getMyProfile(userDetails.getUserId());
        return response;
    }


    @PutMapping("/me")
    @PreAuthorize("hasRole('LABORATORY')")
    public LaboratoryProfileResponse updateMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails,@Valid @RequestBody LaboratoryProfileRequest request) {
        LaboratoryProfileResponse response = laboratoryProfileService.updateMyProfile(userDetails.getUserId(), request);
        return response;
    }


    @GetMapping("/{profileId}")
    @PreAuthorize("hasRole('ADMIN')")
    public LaboratoryProfileResponse getProfileById(@PathVariable Long profileId) {
        LaboratoryProfileResponse response = laboratoryProfileService.getProfileById(profileId);
        return response;
    }
}
