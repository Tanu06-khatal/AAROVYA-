
package com.aarovya.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import com.aarovya.dto.request.RecordVerificationRequest;
import com.aarovya.dto.response.RecordVerificationResponse;
import com.aarovya.service.RecordVerificationService;

@RestController
@RequestMapping("/api/record-verifications")
public class RecordVerificationController {

    private final RecordVerificationService verificationService;

    public RecordVerificationController(RecordVerificationService verificationService) {
		super();
		this.verificationService = verificationService;
	}

	@PostMapping("/{recordId}")
    public ResponseEntity<RecordVerificationResponse> verifyRecord(
            @PathVariable Long recordId,
            @Valid @RequestBody RecordVerificationRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(verificationService.verifyMedicalRecord(
                        recordId, request));
    }

    @GetMapping("/record/{recordId}")
    public ResponseEntity<List<RecordVerificationResponse>> getVerifications(
            @PathVariable Long recordId) {

        return ResponseEntity.ok(
                verificationService.getVerificationsByRecordId(recordId));
    }
}
