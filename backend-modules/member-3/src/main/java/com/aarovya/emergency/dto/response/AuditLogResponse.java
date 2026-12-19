package com.aarovya.emergency.dto.response;

import java.time.OffsetDateTime;

public class AuditLogResponse {

    private Long auditId;

    private Long actorId;

    private Long patientId;

    private String resourceType;

    private Long resourceId;

    private String action;

    private String outcome;

    private String requestId;

    private OffsetDateTime createdAt;

    public AuditLogResponse() {
    }

    public AuditLogResponse(Long auditId, Long actorId, Long patientId, String resourceType, Long resourceId,
            String action, String outcome, String requestId, OffsetDateTime createdAt) {
        this.auditId = auditId;
        this.actorId = actorId;
        this.patientId = patientId;
        this.resourceType = resourceType;
        this.resourceId = resourceId;
        this.action = action;
        this.outcome = outcome;
        this.requestId = requestId;
        this.createdAt = createdAt;
    }

    public Long getAuditId() {
        return auditId;
    }

    public void setAuditId(Long auditId) {
        this.auditId = auditId;
    }

    public Long getActorId() {
        return actorId;
    }

    public void setActorId(Long actorId) {
        this.actorId = actorId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getResourceType() {
        return resourceType;
    }

    public void setResourceType(String resourceType) {
        this.resourceType = resourceType;
    }

    public Long getResourceId() {
        return resourceId;
    }

    public void setResourceId(Long resourceId) {
        this.resourceId = resourceId;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getOutcome() {
        return outcome;
    }

    public void setOutcome(String outcome) {
        this.outcome = outcome;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
