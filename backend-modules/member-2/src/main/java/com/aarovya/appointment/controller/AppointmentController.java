
package com.aarovya.appointment.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.appointment.dto.AppointmentRequest;
import com.aarovya.appointment.dto.AppointmentResponse;
import com.aarovya.appointment.dto.CancelRequest;
import com.aarovya.appointment.dto.RescheduleRequest;

import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.appointment.service.AppointmentService;

import com.aarovya.common.dto.PageResponse;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1/appointments")
public class AppointmentController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final AppointmentService appointmentService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public AppointmentController(
            AppointmentService appointmentService) {

        this.appointmentService = appointmentService;
    }


    // ==========================================
    // 3. BOOK APPOINTMENT
    // ==========================================

    @PostMapping
    public ResponseEntity<AppointmentResponse>
            createAppointment(

                @Valid
                @RequestBody
                AppointmentRequest request,

                @RequestParam(
                        name = "patientId",
                        required = false)
                Long patientId) {

        AppointmentResponse response =
                appointmentService.createAppointment(
                        request,
                        patientId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET APPOINTMENTS
    // ==========================================

    @GetMapping
    public ResponseEntity<PageResponse<AppointmentResponse>>
            getAppointments(

                @RequestParam(
                        name = "patientId",
                        required = false)
                Long patientId,

                @RequestParam(
                        name = "status",
                        required = false)
                AppointmentStatus status,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                appointmentService.getAppointments(
                        patientId,
                        status,
                        page,
                        size)
        );
    }


    // ==========================================
    // 5. GET APPOINTMENT BY ID
    // ==========================================

    @GetMapping("/{appointmentId}")
    public ResponseEntity<AppointmentResponse>
            getAppointmentById(

                @PathVariable("appointmentId")
                Long appointmentId) {

        return ResponseEntity.ok(

                appointmentService.getAppointmentById(
                        appointmentId)
        );
    }


    // ==========================================
    // 6. CONFIRM APPOINTMENT
    // ==========================================

    @PostMapping("/{appointmentId}/confirm")
    public ResponseEntity<AppointmentResponse>
            confirmAppointment(

                @PathVariable("appointmentId")
                Long appointmentId) {

        return ResponseEntity.ok(

                appointmentService.confirmAppointment(
                        appointmentId)
        );
    }


    // ==========================================
    // 7. CANCEL APPOINTMENT
    // ==========================================

    @PostMapping("/{appointmentId}/cancel")
    public ResponseEntity<AppointmentResponse>
            cancelAppointment(

                @PathVariable("appointmentId")
                Long appointmentId,

                @Valid
                @RequestBody
                CancelRequest request) {

        return ResponseEntity.ok(

                appointmentService.cancelAppointment(
                        appointmentId,
                        request)
        );
    }


    // ==========================================
    // 8. RESCHEDULE APPOINTMENT
    // ==========================================

    @PostMapping("/{appointmentId}/reschedule")
    public ResponseEntity<AppointmentResponse>
            rescheduleAppointment(

                @PathVariable("appointmentId")
                Long appointmentId,

                @Valid
                @RequestBody
                RescheduleRequest request) {

        return ResponseEntity.ok(

                appointmentService.rescheduleAppointment(
                        appointmentId,
                        request)
        );
    }

}
