
package com.aarovya.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.dto.DoctorProfileResponse;
import com.aarovya.dto.LaboratoryProfileResponse;
import com.aarovya.services.AdminService;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN') and @sharedRecordIntegration.hasCurrentMfa(principal.userId)")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Verify laboratory
    @PatchMapping("/laboratories/{profileId}/verify")
    public LaboratoryProfileResponse verifyLaboratory(@PathVariable Long profileId) {
        LaboratoryProfileResponse response = adminService.verifyLaboratory(profileId);

        return response;
    }

    // Verify doctor
    @PatchMapping("/doctors/{profileId}/verify")
    public DoctorProfileResponse verifyDoctor(@PathVariable Long profileId) {
        DoctorProfileResponse response = adminService.verifyDoctor(profileId);

        return response;
    }
}
