
package com.aarovya.consultation.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.dto.PageResponse;

import com.aarovya.consultation.dto.PrescriptionRequest;
import com.aarovya.consultation.dto.PrescriptionResponse;

import com.aarovya.consultation.service.PrescriptionService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1")
public class PrescriptionController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final PrescriptionService prescriptionService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public PrescriptionController(
            PrescriptionService prescriptionService) {

        this.prescriptionService = prescriptionService;
    }


    // ==========================================
    // 3. CREATE AND ISSUE PRESCRIPTION
    // ==========================================

    @PostMapping("/consultations/{consultationId}/prescriptions")
    public ResponseEntity<PrescriptionResponse>
            createPrescription(

                @PathVariable("consultationId")
                Long consultationId,

                @Valid
                @RequestBody
                PrescriptionRequest request) {

        PrescriptionResponse response =
                prescriptionService.createPrescription(
                        consultationId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET CONSULTATION PRESCRIPTIONS
    // ==========================================

    @GetMapping("/patients/{patientId}/prescriptions")
    public ResponseEntity<PageResponse<PrescriptionResponse>> getPatientPrescriptions(
            @PathVariable Long patientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(prescriptionService.getPatientPrescriptions(patientId, page, size));
    }

    @GetMapping("/consultations/{consultationId}/prescriptions")
    public ResponseEntity<PageResponse<PrescriptionResponse>>
            getPrescriptions(

                @PathVariable("consultationId")
                Long consultationId,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                prescriptionService.getPrescriptions(
                        consultationId,
                        page,
                        size)
        );
    }

}
