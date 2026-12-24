package com.aarovya.emergency.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class EmergencyReviewRequest {

    @NotBlank
    @Size(max = 30)
    private String decision;

    @NotBlank
    private String notes;

    public EmergencyReviewRequest() {
    }

    public EmergencyReviewRequest(String decision, String notes) {
        this.decision = decision;
        this.notes = notes;
    }

    public String getDecision() {
        return decision;
    }

    public void setDecision(String decision) {
        this.decision = decision;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

}
