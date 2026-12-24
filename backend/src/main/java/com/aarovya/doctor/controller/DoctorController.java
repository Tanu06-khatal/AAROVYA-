
package com.aarovya.doctor.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.dto.PageResponse;

import com.aarovya.doctor.dto.DoctorProfileRequest;
import com.aarovya.doctor.dto.DoctorProfileUpdateRequest;
import com.aarovya.doctor.dto.DoctorProfileResponse;

import com.aarovya.doctor.service.DoctorService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1/doctors")
public class DoctorController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final DoctorService doctorService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public DoctorController(
            DoctorService doctorService) {

        this.doctorService = doctorService;
    }


    // ==========================================
    // 3. GET ALL APPROVED DOCTORS
    // ==========================================

    @GetMapping
    public ResponseEntity<PageResponse<DoctorProfileResponse>>
            getDoctors(

                @RequestParam(required = false)
                String specialization,

                @RequestParam(defaultValue = "0")
                int page,

                @RequestParam(defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                doctorService.getDoctors(
                        specialization,
                        page,
                        size)
        );
    }


    // ==========================================
    // 4. GET DOCTOR BY ID
    // ==========================================

    @GetMapping("/me")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<DoctorProfileResponse> getMyDoctorProfile() {
        return ResponseEntity.ok(doctorService.getMyDoctorProfile());
    }

    @GetMapping("/{doctorId}")
    public ResponseEntity<DoctorProfileResponse>
            getDoctorById(

                @PathVariable("doctorId")
                Long doctorId) {

        return ResponseEntity.ok(

                doctorService.getDoctorById(
                        doctorId)
        );
    }


    // ==========================================
    // 5. CREATE DOCTOR PROFILE
    // ==========================================

    @PostMapping("/me")
    public ResponseEntity<DoctorProfileResponse>
            createDoctorProfile(

                @Valid
                @RequestBody
                DoctorProfileRequest request) {

        DoctorProfileResponse response =
                doctorService.createDoctorProfile(
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 6. UPDATE DOCTOR PROFILE
    // ==========================================

    @PatchMapping("/me")
    public ResponseEntity<DoctorProfileResponse>
            updateDoctorProfile(

                @Valid
                @RequestBody
                DoctorProfileUpdateRequest request) {

        return ResponseEntity.ok(

                doctorService.updateDoctorProfile(
                        request)
        );
    }

}
