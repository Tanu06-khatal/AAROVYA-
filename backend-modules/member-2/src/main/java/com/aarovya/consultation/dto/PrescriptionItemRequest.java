
package com.aarovya.consultation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class PrescriptionItemRequest {


    @NotBlank(message = "Medicine name is required")
    @Size(max = 200,
          message = "Medicine name cannot exceed 200 characters")
    private String medicineName;


    @NotBlank(message = "Dosage is required")
    @Size(max = 100,
          message = "Dosage cannot exceed 100 characters")
    private String dosage;


    @NotBlank(message = "Frequency is required")
    @Size(max = 100,
          message = "Frequency cannot exceed 100 characters")
    private String frequency;


    @NotBlank(message = "Duration is required")
    @Size(max = 100,
          message = "Duration cannot exceed 100 characters")
    private String duration;


    @Size(max = 2000,
          message = "Instructions cannot exceed 2000 characters")
    private String instructions;


    // Default constructor

    public PrescriptionItemRequest() {

    }


    // Parameterized constructor

    public PrescriptionItemRequest(
            String medicineName,
            String dosage,
            String frequency,
            String duration,
            String instructions) {

        this.medicineName = medicineName;
        this.dosage = dosage;
        this.frequency = frequency;
        this.duration = duration;
        this.instructions = instructions;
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


    public String getFrequency() {
        return frequency;
    }

    public void setFrequency(String frequency) {
        this.frequency = frequency;
    }


    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }


    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

}
