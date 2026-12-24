
package com.aarovya.consultation.entity;

import java.time.OffsetDateTime;

import com.aarovya.consultation.enums.PrescriptionStatus;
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
@Table(name = "prescriptions")
public class Prescription {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "prescription_id")
    private Long prescriptionId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "consultation_id", nullable = false)
    private Consultation consultation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private DoctorProfile doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_prescription_id")
    private Prescription previousPrescription;

    @Column(name = "instructions", columnDefinition = "TEXT")
    private String instructions;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private PrescriptionStatus status =
            PrescriptionStatus.DRAFT;

    @Column(name = "issued_at", nullable = false)
    private OffsetDateTime issuedAt;


    // Default constructor

    public Prescription() {

    }


    // Parameterized constructor

    public Prescription(Consultation consultation,
                        DoctorProfile doctor,
                        String instructions) {

        this.consultation = consultation;
        this.doctor = doctor;
        this.instructions = instructions;
        this.status = PrescriptionStatus.DRAFT;

    }


    // Constructor for revised prescription

    public Prescription(Consultation consultation,
                        DoctorProfile doctor,
                        Prescription previousPrescription,
                        String instructions) {

        this.consultation = consultation;
        this.doctor = doctor;
        this.previousPrescription = previousPrescription;
        this.instructions = instructions;
        this.status = PrescriptionStatus.DRAFT;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (status == null) {
            status = PrescriptionStatus.DRAFT;
        }

        if (issuedAt == null) {
            issuedAt = OffsetDateTime.now();
        }

    }


    // Getters and setters

    public Long getPrescriptionId() {
        return prescriptionId;
    }

    public void setPrescriptionId(Long prescriptionId) {
        this.prescriptionId = prescriptionId;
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

    public Prescription getPreviousPrescription() {
        return previousPrescription;
    }

    public void setPreviousPrescription(
            Prescription previousPrescription) {

        this.previousPrescription = previousPrescription;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public PrescriptionStatus getStatus() {
        return status;
    }

    public void setStatus(PrescriptionStatus status) {
        this.status = status;
    }

    public OffsetDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(OffsetDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }

}
