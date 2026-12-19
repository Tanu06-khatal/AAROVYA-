package com.aarovya.record.dto.request;

import com.aarovya.record.enums.AuthenticityStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class AuthenticityReviewRequest {

    @NotNull
    @Positive
    private Long recordVersionId;

    @NotNull
    private AuthenticityStatus decision;

    @NotBlank
    private String reason;

    public AuthenticityReviewRequest() {
    }

    public AuthenticityReviewRequest(Long recordVersionId, AuthenticityStatus decision, String reason) {
        this.recordVersionId = recordVersionId;
        this.decision = decision;
        this.reason = reason;
    }

    public Long getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(Long recordVersionId) {
        this.recordVersionId = recordVersionId;
    }

    public AuthenticityStatus getDecision() {
        return decision;
    }

    public void setDecision(AuthenticityStatus decision) {
        this.decision = decision;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

}
