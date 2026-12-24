
package com.aarovya.lab.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.lab.dto.LabResultRequest;
import com.aarovya.lab.dto.LabResultResponse;
import com.aarovya.lab.dto.PublishResultRequest;

import com.aarovya.lab.service.LabResultService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1")
public class LabResultController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final LabResultService labResultService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public LabResultController(
            LabResultService labResultService) {

        this.labResultService = labResultService;
    }


    // ==========================================
    // 3. CREATE LABORATORY RESULT
    // ==========================================

    @PostMapping("/lab-bookings/{bookingId}/results")
    public ResponseEntity<LabResultResponse>
            createLabResult(

                @PathVariable("bookingId")
                Long bookingId,

                @Valid
                @RequestBody
                LabResultRequest request) {

        LabResultResponse response =
                labResultService.createLabResult(
                        bookingId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. VALIDATE LABORATORY RESULT
    // ==========================================

    @PostMapping("/lab-results/{resultId}/validate")
    public ResponseEntity<LabResultResponse>
            validateLabResult(

                @PathVariable("resultId")
                Long resultId) {

        return ResponseEntity.ok(

                labResultService.validateLabResult(
                        resultId)
        );
    }


    // ==========================================
    // 5. PUBLISH LABORATORY RESULT
    // ==========================================

    @PostMapping("/lab-results/{resultId}/publish")
    public ResponseEntity<LabResultResponse>
            publishLabResult(

                @PathVariable("resultId")
                Long resultId,

                @Valid
                @RequestBody
                PublishResultRequest request) {

        return ResponseEntity.ok(

                labResultService.publishLabResult(
                        resultId,
                        request)
        );
    }


    // ==========================================
    // 6. GET LABORATORY RESULT BY ID
    // ==========================================

    @GetMapping("/lab-bookings/{bookingId}/results")
    public ResponseEntity<com.aarovya.dto.PageResponse<LabResultResponse>> listBookingResults(
            @PathVariable Long bookingId,
            @org.springframework.web.bind.annotation.RequestParam(defaultValue = "0") int page,
            @org.springframework.web.bind.annotation.RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(labResultService.listBookingResults(bookingId, page, size));
    }

    @GetMapping("/lab-results/{resultId}")
    public ResponseEntity<LabResultResponse>
            getLabResultById(

                @PathVariable("resultId")
                Long resultId) {

        return ResponseEntity.ok(

                labResultService.getLabResultById(
                        resultId)
        );
    }

}
