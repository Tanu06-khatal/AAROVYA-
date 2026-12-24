
package com.aarovya.lab.controller;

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

import com.aarovya.appointment.dto.CancelRequest;

import com.aarovya.lab.dto.LabBookingRequest;
import com.aarovya.lab.dto.LabBookingResponse;
import com.aarovya.lab.dto.SpecimenRequest;
import com.aarovya.lab.dto.SpecimenResponse;

import com.aarovya.lab.enums.LabBookingStatus;

import com.aarovya.lab.service.LabBookingService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1/lab-bookings")
public class LabBookingController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final LabBookingService labBookingService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public LabBookingController(
            LabBookingService labBookingService) {

        this.labBookingService = labBookingService;
    }


    // ==========================================
    // 3. CREATE LABORATORY BOOKING
    // ==========================================

    @PostMapping
    public ResponseEntity<LabBookingResponse>
            createLabBooking(

                @Valid
                @RequestBody
                LabBookingRequest request,

                @RequestParam(
                        name = "patientId",
                        required = false)
                Long patientId) {

        LabBookingResponse response =
                labBookingService.createLabBooking(
                        request,
                        patientId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET LABORATORY BOOKINGS
    // ==========================================

    @GetMapping
    public ResponseEntity<PageResponse<LabBookingResponse>>
            getLabBookings(

                @RequestParam(
                        name = "patientId",
                        required = false)
                Long patientId,

                @RequestParam(
                        name = "labId",
                        required = false)
                Long labId,

                @RequestParam(
                        name = "status",
                        required = false)
                LabBookingStatus status,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                labBookingService.getLabBookings(
                        patientId,
                        labId,
                        status,
                        page,
                        size)
        );
    }


    // ==========================================
    // 5. GET LABORATORY BOOKING BY ID
    // ==========================================

    @GetMapping("/{bookingId}")
    public ResponseEntity<LabBookingResponse>
            getLabBookingById(

                @PathVariable("bookingId")
                Long bookingId) {

        return ResponseEntity.ok(

                labBookingService.getLabBookingById(
                        bookingId)
        );
    }


    // ==========================================
    // 6. CANCEL LABORATORY BOOKING
    // ==========================================

    @PostMapping("/{bookingId}/cancel")
    public ResponseEntity<LabBookingResponse>
            cancelLabBooking(

                @PathVariable("bookingId")
                Long bookingId,

                @Valid
                @RequestBody
                CancelRequest request) {

        return ResponseEntity.ok(

                labBookingService.cancelLabBooking(
                        bookingId,
                        request)
        );
    }


    // ==========================================
    // 7. COLLECT SPECIMEN
    // ==========================================

    @GetMapping("/{bookingId}/specimens")
    public ResponseEntity<java.util.List<SpecimenResponse>> getBookingSpecimens(@PathVariable Long bookingId) {
        return ResponseEntity.ok(labBookingService.getBookingSpecimens(bookingId));
    }

    @PostMapping("/{bookingId}/specimens")
    public ResponseEntity<SpecimenResponse>
            collectSpecimen(

                @PathVariable("bookingId")
                Long bookingId,

                @Valid
                @RequestBody
                SpecimenRequest request) {

        SpecimenResponse response =
                labBookingService.collectSpecimen(
                        bookingId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

}
