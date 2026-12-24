
package com.aarovya.doctor.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.dto.PageResponse;

import com.aarovya.doctor.dto.AvailabilityRequest;
import com.aarovya.doctor.dto.AvailabilityResponse;

import com.aarovya.doctor.service.AvailabilityService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1")
public class DoctorAvailabilityController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final AvailabilityService availabilityService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public DoctorAvailabilityController(
            AvailabilityService availabilityService) {

        this.availabilityService = availabilityService;
    }


    // ==========================================
    // 3. CREATE DOCTOR AVAILABILITY
    // ==========================================

    @PostMapping("/doctors/me/availability")
    public ResponseEntity<AvailabilityResponse>
            createAvailability(

                @Valid
                @RequestBody
                AvailabilityRequest request) {

        AvailabilityResponse response =
                availabilityService.createAvailability(
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET DOCTOR AVAILABLE SLOTS
    // ==========================================

    @GetMapping("/doctors/{doctorId}/availability")
    public ResponseEntity<PageResponse<AvailabilityResponse>>
            getDoctorAvailability(

                @PathVariable("doctorId")
                Long doctorId,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                availabilityService.getDoctorAvailability(
                        doctorId,
                        page,
                        size)
        );
    }


    // ==========================================
    // 5. CANCEL DOCTOR AVAILABILITY
    // ==========================================

    @DeleteMapping("/availability/{availabilityId}")
    public ResponseEntity<Void> cancelAvailability(

            @PathVariable("availabilityId")
            Long availabilityId) {

        availabilityService.cancelAvailability(
                availabilityId);

        return ResponseEntity.noContent().build();
    }

}
