
package com.aarovya.lab.controller;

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

import com.aarovya.lab.dto.LaboratoryRequest;
import com.aarovya.lab.dto.LaboratoryResponse;
import com.aarovya.lab.dto.LabTestRequest;
import com.aarovya.lab.dto.LabTestResponse;
import com.aarovya.lab.dto.LabTestUpdateRequest;

import com.aarovya.lab.service.LaboratoryService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1")
public class LaboratoryController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final LaboratoryService laboratoryService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public LaboratoryController(
            LaboratoryService laboratoryService) {

        this.laboratoryService = laboratoryService;
    }


    // ==========================================
    // 3. REGISTER LABORATORY
    // ==========================================

    @PostMapping("/laboratories")
    public ResponseEntity<LaboratoryResponse>
            createLaboratory(

                @Valid
                @RequestBody
                LaboratoryRequest request) {

        LaboratoryResponse response =
                laboratoryService.createLaboratory(
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET APPROVED LABORATORIES
    // ==========================================

    @GetMapping("/laboratories")
    public ResponseEntity<PageResponse<LaboratoryResponse>>
            getLaboratories(

                @RequestParam(
                        name = "search",
                        required = false)
                String search,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                laboratoryService.getLaboratories(
                        search,
                        page,
                        size)
        );
    }


    // ==========================================
    // 5. GET LABORATORY TESTS
    // ==========================================

    @GetMapping("/laboratories/{labId}/tests")
    public ResponseEntity<PageResponse<LabTestResponse>>
            getLaboratoryTests(

                @PathVariable("labId")
                Long labId,

                @RequestParam(
                        name = "search",
                        required = false)
                String search,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                laboratoryService.getLaboratoryTests(
                        labId,
                        search,
                        page,
                        size)
        );
    }


    // ==========================================
    // 6. CREATE LABORATORY TEST
    // ==========================================

    @PostMapping("/laboratories/me/tests")
    public ResponseEntity<LabTestResponse>
            createLabTest(

                @RequestParam(
                        name = "labId",
                        required = false)
                Long labId,

                @Valid
                @RequestBody
                LabTestRequest request) {

        LabTestResponse response =
                laboratoryService.createLabTest(
                        labId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 7. UPDATE LABORATORY TEST
    // ==========================================

    @PatchMapping("/lab-tests/{testId}")
    public ResponseEntity<LabTestResponse>
            updateLabTest(

                @PathVariable("testId")
                Long testId,

                @Valid
                @RequestBody
                LabTestUpdateRequest request) {

        return ResponseEntity.ok(

                laboratoryService.updateLabTest(
                        testId,
                        request)
        );
    }

    @org.springframework.web.bind.annotation.PutMapping("/laboratories/{labId}/staff/{userId}")
    public ResponseEntity<com.aarovya.lab.dto.LabStaffResponse> assignStaff(@PathVariable Long labId,
            @PathVariable Long userId, @Valid @RequestBody com.aarovya.lab.dto.LabStaffAssignmentRequest request) {
        return ResponseEntity.ok(laboratoryService.assignStaff(labId, userId, request));
    }

    @GetMapping("/laboratories/{labId}/staff")
    public ResponseEntity<PageResponse<com.aarovya.lab.dto.LabStaffResponse>> listStaff(@PathVariable Long labId,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(laboratoryService.listStaff(labId, page, size));
    }

}
