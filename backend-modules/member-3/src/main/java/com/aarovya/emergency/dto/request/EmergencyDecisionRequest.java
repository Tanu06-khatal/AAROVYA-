package com.aarovya.emergency.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import com.aarovya.emergency.enums.EmergencyRequestStatus;

public class EmergencyDecisionRequest {

    @NotNull
    private EmergencyRequestStatus decision;

    @NotBlank
    private String reason;

    public EmergencyDecisionRequest() {
    }

    public EmergencyDecisionRequest(EmergencyRequestStatus decision, String reason) {
        this.decision = decision;
        this.reason = reason;
    }

    public EmergencyRequestStatus getDecision() {
        return decision;
    }

    public void setDecision(EmergencyRequestStatus decision) {
        this.decision = decision;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

}
