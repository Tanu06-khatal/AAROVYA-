
package com.aarovya.consultation.dto;

public class PrescriptionItemResponse {


    private Long itemId;

    private String medicineName;

    private String dosage;

    private String frequency;

    private String duration;

    private String instructions;


    // Default constructor

    public PrescriptionItemResponse() {

    }


    // Parameterized constructor

    public PrescriptionItemResponse(
            Long itemId,
            String medicineName,
            String dosage,
            String frequency,
            String duration,
            String instructions) {

        this.itemId = itemId;
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.frequency = frequency;
        this.duration = duration;
        this.instructions = instructions;
    }


    // Getters and setters

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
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
