package com.aarovya.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import com.aarovya.admin.enums.VerificationStatus;

public class VerificationDecisionRequest {

    @NotNull
    private VerificationStatus decision;

    @NotBlank
    private String reason;

    public VerificationDecisionRequest() {
    }

    public VerificationDecisionRequest(VerificationStatus decision, String reason) {
        this.decision = decision;
        this.reason = reason;
    }

    public VerificationStatus getDecision() {
        return decision;
    }

    public void setDecision(VerificationStatus decision) {
        this.decision = decision;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

}
