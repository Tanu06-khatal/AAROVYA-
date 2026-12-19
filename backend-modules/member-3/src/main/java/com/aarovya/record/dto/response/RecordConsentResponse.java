package com.aarovya.record.dto.response;

import java.time.OffsetDateTime;
import com.fasterxml.jackson.databind.JsonNode;

public class RecordConsentResponse {

    private Long consentId;

    private Long patientId;

    private Long recordId;

    private Long recipientId;

    private Long grantedBy;

    private String purpose;

    private JsonNode permissions;

    private String status;

    private OffsetDateTime grantedAt;

    private OffsetDateTime expiresAt;

    private OffsetDateTime revokedAt;

    public RecordConsentResponse() {
    }

    public RecordConsentResponse(Long consentId, Long patientId, Long recordId, Long recipientId,
            Long grantedBy, String purpose, JsonNode permissions, String status, OffsetDateTime grantedAt,
            OffsetDateTime expiresAt, OffsetDateTime revokedAt) {
        this.consentId = consentId;
        this.patientId = patientId;
        this.recordId = recordId;
        this.recipientId = recipientId;
        this.grantedBy = grantedBy;
        this.purpose = purpose;
        this.permissions = permissions;
        this.status = status;
        this.grantedAt = grantedAt;
        this.expiresAt = expiresAt;
        this.revokedAt = revokedAt;
    }

    public Long getConsentId() {
        return consentId;
    }

    public void setConsentId(Long consentId) {
        this.consentId = consentId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public Long getRecordId() {
        return recordId;
    }

    public void setRecordId(Long recordId) {
        this.recordId = recordId;
    }

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
    }

    public Long getGrantedBy() {
        return grantedBy;
    }

    public void setGrantedBy(Long grantedBy) {
        this.grantedBy = grantedBy;
    }

    public String getPurpose() {
        return purpose;
    }

    public void setPurpose(String purpose) {
        this.purpose = purpose;
    }

    public JsonNode getPermissions() {
        return permissions;
    }

    public void setPermissions(JsonNode permissions) {
        this.permissions = permissions;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public OffsetDateTime getGrantedAt() {
        return grantedAt;
    }

    public void setGrantedAt(OffsetDateTime grantedAt) {
        this.grantedAt = grantedAt;
    }

    public OffsetDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(OffsetDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public OffsetDateTime getRevokedAt() {
        return revokedAt;
    }

    public void setRevokedAt(OffsetDateTime revokedAt) {
        this.revokedAt = revokedAt;
    }

}
