package com.aarovya.emergency.dto.response;

import java.time.OffsetDateTime;

public class QrResponse {

    private Long qrId;

    private String qrImageBase64;

    private OffsetDateTime expiresAt;

    public QrResponse() {
    }

    public QrResponse(Long qrId, String qrImageBase64, OffsetDateTime expiresAt) {
        this.qrId = qrId;
        this.qrImageBase64 = qrImageBase64;
        this.expiresAt = expiresAt;
    }

    public Long getQrId() {
        return qrId;
    }

    public void setQrId(Long qrId) {
        this.qrId = qrId;
    }

    public String getQrImageBase64() {
        return qrImageBase64;
    }

    public void setQrImageBase64(String qrImageBase64) {
        this.qrImageBase64 = qrImageBase64;
    }

    public OffsetDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(OffsetDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

}
