package com.aarovya.emergency.dto.response;

import java.time.OffsetDateTime;
import com.aarovya.emergency.enums.EmergencyRequestStatus;

public class EmergencyRequestResponse {

    private Long requestId;

    private EmergencyRequestStatus status;

    private OffsetDateTime requestedAt;

    public EmergencyRequestResponse() {
    }

    public EmergencyRequestResponse(Long requestId, EmergencyRequestStatus status,
            OffsetDateTime requestedAt) {
        this.requestId = requestId;
        this.status = status;
        this.requestedAt = requestedAt;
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

    public OffsetDateTime getRequestedAt() {
        return requestedAt;
    }

    public void setRequestedAt(OffsetDateTime requestedAt) {
        this.requestedAt = requestedAt;
    }

}
