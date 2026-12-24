
package com.aarovya.medication.dto;

import java.time.LocalDate;

import com.aarovya.medication.enums.MedicationStatus;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class MedicationUpdateRequest {


    @Size(max = 200,
          message = "Medicine name cannot exceed 200 characters")
    @Pattern(regexp = "(?s).*\\S.*",
             message = "Medicine name cannot be blank")
    private String medicineName;


    @Size(max = 100,
          message = "Dosage cannot exceed 100 characters")
    @Pattern(regexp = "(?s).*\\S.*",
             message = "Dosage cannot be blank")
    private String dosage;


    private LocalDate endDate;


    private MedicationStatus status;


    // Default constructor

    public MedicationUpdateRequest() {

    }


    // Parameterized constructor

    public MedicationUpdateRequest(
            String medicineName,
            String dosage,
            LocalDate endDate,
            MedicationStatus status) {

        this.medicineName = medicineName;
        this.dosage = dosage;
        this.endDate = endDate;
        this.status = status;
    }


    // Getters and setters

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

}
