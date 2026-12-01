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

import com.aarovya.entities.DoctorProfile;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.DoctorProfileService;

@RestController
@RequestMapping("/api/doctor-profiles")
public class DoctorProfileController {

    private final DoctorProfileService doctorProfileService;

    public DoctorProfileController(DoctorProfileService doctorProfileService) {
        this.doctorProfileService = doctorProfileService;
    }

    @PostMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public DoctorProfile createMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody DoctorProfile request) {

        DoctorProfile profile = doctorProfileService.createProfile(userDetails.getUserId(), request);

        return profile;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public DoctorProfile getMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {

        DoctorProfile profile = doctorProfileService.getMyProfile(userDetails.getUserId());

        return profile;
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('DOCTOR')")
    public DoctorProfile updateMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody DoctorProfile request) {
        DoctorProfile profile = doctorProfileService.updateMyProfile(userDetails.getUserId(), request);
        return profile;
    }

    @GetMapping("/{profileId}")
    @PreAuthorize("hasRole('ADMIN')")
    public DoctorProfile getProfileById(@PathVariable Long profileId) {

        DoctorProfile profile = doctorProfileService.getProfileById(profileId);

        return profile;
    }
}