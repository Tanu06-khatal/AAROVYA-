
package com.aarovya.medication.dto;

import java.time.LocalDate;

import com.aarovya.medication.enums.MedicationSource;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class MedicationRequest {


    @Positive(message = "Prescription item ID must be positive")
    private Long prescriptionItemId;


    @Size(max = 200,
          message = "Medicine name cannot exceed 200 characters")
    private String medicineName;


    @Size(max = 100,
          message = "Dosage cannot exceed 100 characters")
    private String dosage;


    @NotNull(message = "Medication source is required")
    private MedicationSource source;


    @NotNull(message = "Start date is required")
    private LocalDate startDate;


    private LocalDate endDate;


    // Default constructor

    public MedicationRequest() {

    }


    // Parameterized constructor

    public MedicationRequest(
            Long prescriptionItemId,
            String medicineName,
            String dosage,
            MedicationSource source,
            LocalDate startDate,
            LocalDate endDate) {

        this.prescriptionItemId = prescriptionItemId;
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.source = source;
        this.startDate = startDate;
        this.endDate = endDate;
    }


    // Custom validation

    @JsonIgnore
    @AssertTrue(message = "End date cannot be before start date")
    public boolean isDateRangeValid() {

        if (startDate == null || endDate == null) {
            return true;
        }

        return !endDate.isBefore(startDate);
    }


    @JsonIgnore
    @AssertTrue(message = "Invalid medication source or medication details")
    public boolean isSourceValid() {

        if (source == null) {
            return true;
        }

        if (source == MedicationSource.PRESCRIPTION) {

            return prescriptionItemId != null
                    && medicineName == null
                    && dosage == null;
        }

        if (source == MedicationSource.PATIENT_REPORTED) {

            return prescriptionItemId == null
                    && medicineName != null
                    && !medicineName.isBlank()
                    && dosage != null
                    && !dosage.isBlank();
        }

        return false;
    }


    // Getters and setters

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

}
