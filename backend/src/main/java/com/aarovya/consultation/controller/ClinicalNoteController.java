
package com.aarovya.consultation.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.consultation.dto.ClinicalNoteRequest;
import com.aarovya.consultation.dto.ClinicalNoteResponse;

import com.aarovya.consultation.service.ClinicalNoteService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1")
public class ClinicalNoteController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final ClinicalNoteService clinicalNoteService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public ClinicalNoteController(
            ClinicalNoteService clinicalNoteService) {

        this.clinicalNoteService = clinicalNoteService;
    }


    // ==========================================
    // 3. CREATE CLINICAL NOTE
    // ==========================================

    @PostMapping("/consultations/{consultationId}/notes")
    public ResponseEntity<ClinicalNoteResponse>
            createClinicalNote(

                @PathVariable("consultationId")
                Long consultationId,

                @Valid
                @RequestBody
                ClinicalNoteRequest request) {

        ClinicalNoteResponse response =
                clinicalNoteService.createClinicalNote(
                        consultationId,
                        request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. FINALIZE CLINICAL NOTE
    // ==========================================

    @PostMapping("/consultation-notes/{noteId}/finalize")
    public ResponseEntity<ClinicalNoteResponse>
            finalizeClinicalNote(

                @PathVariable("noteId")
                Long noteId) {

        return ResponseEntity.ok(

                clinicalNoteService.finalizeClinicalNote(
                        noteId)
        );
    }

}
