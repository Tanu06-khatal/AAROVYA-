package com.aarovya.emergency.dto.request;

import java.time.OffsetDateTime;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Future;

public class QrCreateRequest {

    @NotNull
    @Future
    private OffsetDateTime expiresAt;

    public QrCreateRequest() {
    }

    public QrCreateRequest(OffsetDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public OffsetDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(OffsetDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

}
