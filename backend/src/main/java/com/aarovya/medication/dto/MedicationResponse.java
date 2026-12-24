
package com.aarovya.medication.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

import com.aarovya.medication.enums.MedicationSource;
import com.aarovya.medication.enums.MedicationStatus;

public class MedicationResponse {


    private Long medicationId;

    private Long patientId;

    private Long prescriptionItemId;

    private String medicineName;

    private String dosage;

    private MedicationSource source;

    private LocalDate startDate;

    private LocalDate endDate;

    private MedicationStatus status;

    private OffsetDateTime createdAt;


    // Default constructor

    public MedicationResponse() {

    }


    // Parameterized constructor

    public MedicationResponse(
            Long medicationId,
            Long patientId,
            Long prescriptionItemId,
            String medicineName,
            String dosage,
            MedicationSource source,
            LocalDate startDate,
            LocalDate endDate,
            MedicationStatus status,
            OffsetDateTime createdAt) {

        this.medicationId = medicationId;
        this.patientId = patientId;
        this.prescriptionItemId = prescriptionItemId;
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.source = source;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
        this.createdAt = createdAt;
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


    public Long getPrescriptionItemId() {
        return prescriptionItemId;
    }

    public void setPrescriptionItemId(
            Long prescriptionItemId) {

        this.prescriptionItemId = prescriptionItemId;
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
