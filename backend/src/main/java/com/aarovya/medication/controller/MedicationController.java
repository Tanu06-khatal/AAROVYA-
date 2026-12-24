
package com.aarovya.medication.controller;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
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

import com.aarovya.medication.dto.MedicationRequest;
import com.aarovya.medication.dto.MedicationResponse;
import com.aarovya.medication.dto.MedicationUpdateRequest;

import com.aarovya.medication.dto.MedicationScheduleRequest;
import com.aarovya.medication.dto.MedicationScheduleResponse;
import com.aarovya.medication.dto.MedicationScheduleUpdateRequest;

import com.aarovya.medication.dto.DoseEventResponse;
import com.aarovya.medication.dto.DoseReportRequest;
import com.aarovya.medication.dto.DoseReportResponse;

import com.aarovya.medication.enums.MedicationStatus;

import com.aarovya.medication.service.MedicationService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1")
public class MedicationController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final MedicationService medicationService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public MedicationController(
            MedicationService medicationService) {

        this.medicationService = medicationService;
    }


    // ==========================================
    // 3. CREATE MEDICATION
    // ==========================================

    @PostMapping("/patients/{patientId}/medications")
    public ResponseEntity<MedicationResponse>
            createMedication(

                @PathVariable("patientId")
                Long patientId,

                @Valid
                @RequestBody
                MedicationRequest request) {

        MedicationResponse response =
                medicationService.createMedication(
                        patientId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET PATIENT MEDICATIONS
    // ==========================================

    @GetMapping("/patients/{patientId}/medications")
    public ResponseEntity<PageResponse<MedicationResponse>>
            getMedications(

                @PathVariable("patientId")
                Long patientId,

                @RequestParam(
                        name = "status",
                        required = false)
                MedicationStatus status,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                medicationService.getMedications(
                        patientId,
                        status,
                        page,
                        size)
        );
    }


    // ==========================================
    // 5. UPDATE MEDICATION
    // ==========================================

    @PatchMapping("/medications/{medicationId}")
    public ResponseEntity<MedicationResponse>
            updateMedication(

                @PathVariable("medicationId")
                Long medicationId,

                @Valid
                @RequestBody
                MedicationUpdateRequest request) {

        return ResponseEntity.ok(

                medicationService.updateMedication(
                        medicationId,
                        request)
        );
    }


    // ==========================================
    // 6. CREATE MEDICATION SCHEDULE
    // ==========================================

    @GetMapping("/medications/{medicationId}/schedules")
    public ResponseEntity<java.util.List<MedicationScheduleResponse>> getMedicationSchedules(
            @PathVariable Long medicationId) {
        return ResponseEntity.ok(medicationService.getMedicationSchedules(medicationId));
    }

    @PostMapping("/medications/{medicationId}/schedules")
    public ResponseEntity<MedicationScheduleResponse>
            createSchedule(

                @PathVariable("medicationId")
                Long medicationId,

                @Valid
                @RequestBody
                MedicationScheduleRequest request) {

        MedicationScheduleResponse response =
                medicationService.createSchedule(
                        medicationId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 7. UPDATE MEDICATION SCHEDULE
    // ==========================================

    @PatchMapping("/medication-schedules/{scheduleId}")
    public ResponseEntity<MedicationScheduleResponse>
            updateSchedule(

                @PathVariable("scheduleId")
                Long scheduleId,

                @Valid
                @RequestBody
                MedicationScheduleUpdateRequest request) {

        return ResponseEntity.ok(

                medicationService.updateSchedule(
                        scheduleId,
                        request)
        );
    }


    // ==========================================
    // 8. GET PATIENT DOSE EVENTS
    // ==========================================

    @GetMapping("/patients/{patientId}/dose-events")
    public ResponseEntity<PageResponse<DoseEventResponse>>
            getDoseEvents(

                @PathVariable("patientId")
                Long patientId,

                @RequestParam("fromDate")
                @DateTimeFormat(
                        iso = DateTimeFormat.ISO.DATE)
                LocalDate fromDate,

                @RequestParam("toDate")
                @DateTimeFormat(
                        iso = DateTimeFormat.ISO.DATE)
                LocalDate toDate,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                medicationService.getDoseEvents(
                        patientId,
                        fromDate,
                        toDate,
                        page,
                        size)
        );
    }


    // ==========================================
    // 9. REPORT MEDICATION DOSE
    // ==========================================

    @PostMapping("/medication-schedules/{scheduleId}/dose-reports")
    public ResponseEntity<DoseReportResponse>
            reportDose(

                @PathVariable("scheduleId")
                Long scheduleId,

                @Valid
                @RequestBody
                DoseReportRequest request) {

        return ResponseEntity.ok(

                medicationService.reportDose(
                        scheduleId,
                        request)
        );
    }

}
