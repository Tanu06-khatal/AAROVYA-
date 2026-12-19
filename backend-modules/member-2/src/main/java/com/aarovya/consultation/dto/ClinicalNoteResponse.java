
package com.aarovya.consultation.dto;

import java.time.OffsetDateTime;

import com.aarovya.consultation.enums.ClinicalNoteStatus;

public class ClinicalNoteResponse {


    private Long noteId;

    private Long consultationId;

    private Long doctorId;

    private Long previousNoteId;

    private String notes;

    private ClinicalNoteStatus status;

    private OffsetDateTime finalizedAt;

    private OffsetDateTime createdAt;


    // Default constructor

    public ClinicalNoteResponse() {

    }


    // Parameterized constructor

    public ClinicalNoteResponse(
            Long noteId,
            Long consultationId,
            Long doctorId,
            Long previousNoteId,
            String notes,
            ClinicalNoteStatus status,
            OffsetDateTime finalizedAt,
            OffsetDateTime createdAt) {

        this.noteId = noteId;
        this.consultationId = consultationId;
        this.doctorId = doctorId;
        this.previousNoteId = previousNoteId;
        this.notes = notes;
        this.status = status;
        this.finalizedAt = finalizedAt;
        this.createdAt = createdAt;
    }


    // Getters and setters

    public Long getNoteId() {
        return noteId;
    }

    public void setNoteId(Long noteId) {
        this.noteId = noteId;
    }


    public Long getConsultationId() {
        return consultationId;
    }

    public void setConsultationId(Long consultationId) {
        this.consultationId = consultationId;
    }


    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }


    public Long getPreviousNoteId() {
        return previousNoteId;
    }

    public void setPreviousNoteId(Long previousNoteId) {
        this.previousNoteId = previousNoteId;
    }


    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }


    public ClinicalNoteStatus getStatus() {
        return status;
    }

    public void setStatus(ClinicalNoteStatus status) {
        this.status = status;
    }


    public OffsetDateTime getFinalizedAt() {
        return finalizedAt;
    }

    public void setFinalizedAt(OffsetDateTime finalizedAt) {
        this.finalizedAt = finalizedAt;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
