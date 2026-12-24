
package com.aarovya.consultation.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class PrescriptionRequest {


    @Positive(message = "Previous prescription ID must be positive")
    private Long previousPrescriptionId;


    @Size(max = 5000,
          message = "Instructions cannot exceed 5000 characters")
    private String instructions;


    @NotEmpty(message = "At least one medicine is required")
    @Size(max = 50,
          message = "A prescription cannot contain more than 50 medicines")
    @Valid
    private List<@NotNull(message = "Medicine item cannot be null")
                 PrescriptionItemRequest> items;


    // Default constructor

    public PrescriptionRequest() {

    }


    // Parameterized constructor

    public PrescriptionRequest(
            Long previousPrescriptionId,
            String instructions,
            List<PrescriptionItemRequest> items) {

        this.previousPrescriptionId = previousPrescriptionId;
        this.instructions = instructions;
        this.items = items;
    }


    // Getters and setters

    public Long getPreviousPrescriptionId() {
        return previousPrescriptionId;
    }

    public void setPreviousPrescriptionId(
            Long previousPrescriptionId) {

        this.previousPrescriptionId = previousPrescriptionId;
    }


    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }


    public List<PrescriptionItemRequest> getItems() {
        return items;
    }

    public void setItems(
            List<PrescriptionItemRequest> items) {

        this.items = items;
    }

}
