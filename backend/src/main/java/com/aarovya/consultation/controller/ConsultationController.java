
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

import com.aarovya.consultation.dto.ConsultationResponse;
import com.aarovya.consultation.dto.ConsultationMessageRequest;
import com.aarovya.consultation.dto.ConsultationMessageResponse;

import com.aarovya.consultation.service.ConsultationService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1")
public class ConsultationController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final ConsultationService consultationService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public ConsultationController(
            ConsultationService consultationService) {

        this.consultationService = consultationService;
    }


    // ==========================================
    // 3. START CONSULTATION
    // ==========================================

    @PostMapping("/appointments/{appointmentId}/consultations")
    public ResponseEntity<ConsultationResponse>
            startConsultation(

                @PathVariable("appointmentId")
                Long appointmentId) {

        ConsultationResponse response =
                consultationService.startConsultation(
                        appointmentId);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET CONSULTATION DETAILS
    // ==========================================

    @GetMapping("/appointments/{appointmentId}/consultations")
    public ResponseEntity<ConsultationResponse> getConsultationByAppointmentId(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(consultationService.getConsultationByAppointmentId(appointmentId));
    }

    @GetMapping("/consultations/{consultationId}")
    public ResponseEntity<ConsultationResponse>
            getConsultationById(

                @PathVariable("consultationId")
                Long consultationId) {

        return ResponseEntity.ok(

                consultationService.getConsultationById(
                        consultationId)
        );
    }


    // ==========================================
    // 5. SEND CONSULTATION MESSAGE
    // ==========================================

    @PostMapping("/consultations/{consultationId}/messages")
    public ResponseEntity<ConsultationMessageResponse>
            sendMessage(

                @PathVariable("consultationId")
                Long consultationId,

                @Valid
                @RequestBody
                ConsultationMessageRequest request) {

        ConsultationMessageResponse response =
                consultationService.sendMessage(
                        consultationId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 6. GET CONSULTATION MESSAGES
    // ==========================================

    @GetMapping("/consultations/{consultationId}/messages")
    public ResponseEntity<PageResponse<ConsultationMessageResponse>>
            getMessages(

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

                consultationService.getMessages(
                        consultationId,
                        page,
                        size)
        );
    }


    // ==========================================
    // 7. CLOSE CONSULTATION
    // ==========================================

    @PostMapping("/consultations/{consultationId}/close")
    public ResponseEntity<ConsultationResponse>
            closeConsultation(

                @PathVariable("consultationId")
                Long consultationId) {

        return ResponseEntity.ok(

                consultationService.closeConsultation(
                        consultationId)
        );
    }

}
