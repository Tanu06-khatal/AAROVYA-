
package com.aarovya.consultation.entity;

import java.time.OffsetDateTime;

import com.aarovya.consultation.enums.ClinicalNoteStatus;
import com.aarovya.doctor.entity.DoctorProfile;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "\"clinicalNotes\"")
public class ClinicalNote {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "note_id")
    private Long noteId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "consultation_id", nullable = false)
    private Consultation consultation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private DoctorProfile doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_note_id")
    private ClinicalNote previousNote;

    @Column(name = "notes", nullable = false,
            columnDefinition = "TEXT")
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ClinicalNoteStatus status =
            ClinicalNoteStatus.DRAFT;

    @Column(name = "finalized_at")
    private OffsetDateTime finalizedAt;

    @Column(name = "created_at", nullable = false,
            updatable = false)
    private OffsetDateTime createdAt;


    // Default constructor

    public ClinicalNote() {

    }


    // Parameterized constructor

    public ClinicalNote(Consultation consultation,
                        DoctorProfile doctor,
                        String notes) {

        this.consultation = consultation;
        this.doctor = doctor;
        this.notes = notes;
        this.status = ClinicalNoteStatus.DRAFT;

    }


    // Constructor for revised clinical note

    public ClinicalNote(Consultation consultation,
                        DoctorProfile doctor,
                        ClinicalNote previousNote,
                        String notes) {

        this.consultation = consultation;
        this.doctor = doctor;
        this.previousNote = previousNote;
        this.notes = notes;
        this.status = ClinicalNoteStatus.DRAFT;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }

        if (status == null) {
            status = ClinicalNoteStatus.DRAFT;
        }

    }


    // Getters and setters

    public Long getNoteId() {
        return noteId;
    }

    public void setNoteId(Long noteId) {
        this.noteId = noteId;
    }

    public Consultation getConsultation() {
        return consultation;
    }

    public void setConsultation(
            Consultation consultation) {

        this.consultation = consultation;
    }

    public DoctorProfile getDoctor() {
        return doctor;
    }

    public void setDoctor(DoctorProfile doctor) {
        this.doctor = doctor;
    }

    public ClinicalNote getPreviousNote() {
        return previousNote;
    }

    public void setPreviousNote(ClinicalNote previousNote) {
        this.previousNote = previousNote;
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

    public void setFinalizedAt(
            OffsetDateTime finalizedAt) {

        this.finalizedAt = finalizedAt;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
