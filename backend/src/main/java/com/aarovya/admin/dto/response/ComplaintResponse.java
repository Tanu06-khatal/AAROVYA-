package com.aarovya.admin.dto.response;

import java.time.OffsetDateTime;
import com.aarovya.admin.enums.ComplaintStatus;

public class ComplaintResponse {

    private Long complaintId;

    private Long userId;

    private String subject;

    private String description;

    private ComplaintStatus status;

    private Long resolvedBy;

    private String resolution;

    private OffsetDateTime createdAt;

    private OffsetDateTime resolvedAt;

    public ComplaintResponse() {
    }

    public ComplaintResponse(Long complaintId, Long userId, String subject, String description,
            ComplaintStatus status, Long resolvedBy, String resolution, OffsetDateTime createdAt,
            OffsetDateTime resolvedAt) {
        this.complaintId = complaintId;
        this.userId = userId;
        this.subject = subject;
        this.description = description;
        this.status = status;
        this.resolvedBy = resolvedBy;
        this.resolution = resolution;
        this.createdAt = createdAt;
        this.resolvedAt = resolvedAt;
    }

    public Long getComplaintId() {
        return complaintId;
    }

    public void setComplaintId(Long complaintId) {
        this.complaintId = complaintId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ComplaintStatus getStatus() {
        return status;
    }

    public void setStatus(ComplaintStatus status) {
        this.status = status;
    }

    public Long getResolvedBy() {
        return resolvedBy;
    }

    public void setResolvedBy(Long resolvedBy) {
        this.resolvedBy = resolvedBy;
    }

    public String getResolution() {
        return resolution;
    }

    public void setResolution(String resolution) {
        this.resolution = resolution;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(OffsetDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }

}
