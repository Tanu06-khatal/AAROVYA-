package com.aarovya.admin.dto.response;

import java.time.OffsetDateTime;
import com.aarovya.admin.enums.VerificationStatus;

public class VerificationResponse {

    private Long verificationId;

    private Long doctorId;

    private Long labId;

    private VerificationStatus status;

    private Long reviewedBy;

    private String remarks;

    private OffsetDateTime createdAt;

    private OffsetDateTime reviewedAt;

    public VerificationResponse() {
    }

    public VerificationResponse(Long verificationId, Long doctorId, Long labId, VerificationStatus status,
            Long reviewedBy, String remarks, OffsetDateTime createdAt, OffsetDateTime reviewedAt) {
        this.verificationId = verificationId;
        this.doctorId = doctorId;
        this.labId = labId;
        this.status = status;
        this.reviewedBy = reviewedBy;
        this.remarks = remarks;
        this.createdAt = createdAt;
        this.reviewedAt = reviewedAt;
    }

    public Long getVerificationId() {
        return verificationId;
    }

    public void setVerificationId(Long verificationId) {
        this.verificationId = verificationId;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public Long getLabId() {
        return labId;
    }

    public void setLabId(Long labId) {
        this.labId = labId;
    }

    public VerificationStatus getStatus() {
        return status;
    }

    public void setStatus(VerificationStatus status) {
        this.status = status;
    }

    public Long getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(Long reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(OffsetDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

}
