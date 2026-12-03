
package com.aarovya.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.entities.DoctorProfile;
import com.aarovya.entities.LaboratoryProfile;
import com.aarovya.services.AdminService;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Verify laboratory
    @PatchMapping("/laboratories/{profileId}/verify")
    public LaboratoryProfile verifyLaboratory(@PathVariable Long profileId) {
        LaboratoryProfile profile = adminService.verifyLaboratory(profileId);

        return profile;
    }

    // Verify doctor
    @PatchMapping("/doctors/{profileId}/verify")
    public DoctorProfile verifyDoctor( @PathVariable Long profileId) {
        DoctorProfile profile = adminService.verifyDoctor(profileId);

        return profile;
    }
}
