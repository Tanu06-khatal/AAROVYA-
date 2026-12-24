
package com.aarovya.medication.entity;

import java.time.LocalDate;
import java.time.OffsetDateTime;

import com.aarovya.consultation.entity.PrescriptionItem;
import com.aarovya.medication.enums.MedicationSource;
import com.aarovya.medication.enums.MedicationStatus;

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
@Table(name = "medications")
public class Medication {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "medication_id")
    private Long medicationId;

    @Column(name = "patient_id", nullable = false)
    private Long patientId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prescription_item_id")
    private PrescriptionItem prescriptionItem;

    @Column(name = "medicine_name", nullable = false,
            length = 200)
    private String medicineName;

    @Column(name = "dosage", nullable = false,
            length = 100)
    private String dosage;

    @Enumerated(EnumType.STRING)
    @Column(name = "source", nullable = false,
            length = 30)
    private MedicationSource source;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false,
            length = 20)
    private MedicationStatus status =
            MedicationStatus.ACTIVE;

    @Column(name = "created_at", nullable = false,
            updatable = false)
    private OffsetDateTime createdAt;


    // Default constructor

    public Medication() {

    }


    // Parameterized constructor

    public Medication(Long patientId,
                      PrescriptionItem prescriptionItem,
                      String medicineName,
                      String dosage,
                      MedicationSource source,
                      LocalDate startDate,
                      LocalDate endDate) {

        this.patientId = patientId;
        this.prescriptionItem = prescriptionItem;
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.source = source;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = MedicationStatus.ACTIVE;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }

        if (status == null) {
            status = MedicationStatus.ACTIVE;
        }

    }


    // Getters and setters

    public Long getMedicationId() {
        return medicationId;
    }

    public void setMedicationId(Long medicationId) {
        this.medicationId = medicationId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public PrescriptionItem getPrescriptionItem() {
        return prescriptionItem;
    }

    public void setPrescriptionItem(
            PrescriptionItem prescriptionItem) {

        this.prescriptionItem = prescriptionItem;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public void setMedicineName(String medicineName) {
        this.medicineName = medicineName;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }

    public MedicationSource getSource() {
        return source;
    }

    public void setSource(MedicationSource source) {
        this.source = source;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public MedicationStatus getStatus() {
        return status;
    }

    public void setStatus(MedicationStatus status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
