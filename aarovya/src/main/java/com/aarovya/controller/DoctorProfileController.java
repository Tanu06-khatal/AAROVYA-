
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

import com.aarovya.dto.DoctorProfileRequest;
import com.aarovya.dto.DoctorProfileResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.DoctorProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/doctor-profiles")
public class DoctorProfileController {

    private final DoctorProfileService doctorProfileService;

    public DoctorProfileController(DoctorProfileService doctorProfileService) {
        this.doctorProfileService = doctorProfileService;
    }

    @PostMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public DoctorProfileResponse createMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails,@Valid @RequestBody DoctorProfileRequest request) {
        DoctorProfileResponse response = doctorProfileService.createProfile(userDetails.getUserId(), request);
        return response;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public DoctorProfileResponse getMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {
        DoctorProfileResponse response = doctorProfileService.getMyProfile(userDetails.getUserId());
        return response;
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public DoctorProfileResponse updateMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody DoctorProfileRequest request) {

        DoctorProfileResponse response = doctorProfileService.updateMyProfile(userDetails.getUserId(), request);

        return response;
    }

    @GetMapping("/{profileId}")
    @PreAuthorize("hasRole('ADMIN')")
    public DoctorProfileResponse getProfileById(@PathVariable Long profileId) {
        DoctorProfileResponse response = doctorProfileService.getProfileById(profileId);
        return response;
    }
}
