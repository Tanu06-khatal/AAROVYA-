package com.aarovya.emergency.dto.response;

import java.time.OffsetDateTime;

public class EmergencyReviewResponse {

    private Long grantId;

    private Long reviewedBy;

    private OffsetDateTime reviewedAt;

    private String reviewOutcome;

    public EmergencyReviewResponse() {
    }

    public EmergencyReviewResponse(Long grantId, Long reviewedBy, OffsetDateTime reviewedAt,
            String reviewOutcome) {
        this.grantId = grantId;
        this.reviewedBy = reviewedBy;
        this.reviewedAt = reviewedAt;
        this.reviewOutcome = reviewOutcome;
    }

    public Long getGrantId() {
        return grantId;
    }

    public void setGrantId(Long grantId) {
        this.grantId = grantId;
    }

    public Long getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(Long reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public OffsetDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(OffsetDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public String getReviewOutcome() {
        return reviewOutcome;
    }

    public void setReviewOutcome(String reviewOutcome) {
        this.reviewOutcome = reviewOutcome;
    }

}
