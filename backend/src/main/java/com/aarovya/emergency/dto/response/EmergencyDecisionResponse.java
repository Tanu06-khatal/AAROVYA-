package com.aarovya.emergency.dto.response;

import java.time.OffsetDateTime;
import com.aarovya.emergency.enums.EmergencyRequestStatus;

public class EmergencyDecisionResponse {

    private Long requestId;

    private EmergencyRequestStatus status;

    private OffsetDateTime decidedAt;

    private Long grantId;

    private OffsetDateTime validFrom;

    private OffsetDateTime expiresAt;

    public EmergencyDecisionResponse() {
    }

    public EmergencyDecisionResponse(Long requestId, EmergencyRequestStatus status, OffsetDateTime decidedAt,
            Long grantId, OffsetDateTime validFrom, OffsetDateTime expiresAt) {
        this.requestId = requestId;
        this.status = status;
        this.decidedAt = decidedAt;
        this.grantId = grantId;
        this.validFrom = validFrom;
        this.expiresAt = expiresAt;
    }

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public EmergencyRequestStatus getStatus() {
        return status;
    }

    public void setStatus(EmergencyRequestStatus status) {
        this.status = status;
    }

    public OffsetDateTime getDecidedAt() {
        return decidedAt;
    }

    public void setDecidedAt(OffsetDateTime decidedAt) {
        this.decidedAt = decidedAt;
    }

    public Long getGrantId() {
        return grantId;
    }

    public void setGrantId(Long grantId) {
        this.grantId = grantId;
    }

    public OffsetDateTime getValidFrom() {
        return validFrom;
    }

    public void setValidFrom(OffsetDateTime validFrom) {
        this.validFrom = validFrom;
    }

    public OffsetDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(OffsetDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

}
