package com.aarovya.emergency.entity;

import java.time.OffsetDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import com.aarovya.emergency.enums.EmergencyQrStatus;

@Entity
@Table(name = "\"emergencyQrTokens\"")
public class EmergencyQrToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "qr_id")
    private Long qrId;

    @Column(name = "emergency_profile_id", nullable = false, updatable = false)
    private Long emergencyProfileId;

    @Column(name = "token_hash", nullable = false, unique = true, length = 255, updatable = false)
    private String tokenHash;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "expires_at", nullable = false, updatable = false)
    private OffsetDateTime expiresAt;

    @Column(name = "revoked_at")
    private OffsetDateTime revokedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private EmergencyQrStatus status;

    public EmergencyQrToken() {
    }

    public EmergencyQrToken(Long emergencyProfileId, String tokenHash, OffsetDateTime createdAt,
            OffsetDateTime expiresAt, EmergencyQrStatus status) {
        this.emergencyProfileId = emergencyProfileId;
        this.tokenHash = tokenHash;
        this.createdAt = createdAt;
        this.expiresAt = expiresAt;
        this.status = status;
    }

    public Long getQrId() {
        return qrId;
    }

    public void setQrId(Long qrId) {
        this.qrId = qrId;
    }

    public Long getEmergencyProfileId() {
        return emergencyProfileId;
    }

    public void setEmergencyProfileId(Long emergencyProfileId) {
        this.emergencyProfileId = emergencyProfileId;
    }

    public String getTokenHash() {
        return tokenHash;
    }

    public void setTokenHash(String tokenHash) {
        this.tokenHash = tokenHash;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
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

    public EmergencyQrStatus getStatus() {
        return status;
    }

    public void setStatus(EmergencyQrStatus status) {
        this.status = status;
    }

    public boolean isActiveAt(OffsetDateTime time) {
        return status == EmergencyQrStatus.ACTIVE && revokedAt == null && !createdAt.isAfter(time)
                && expiresAt.isAfter(time);
    }

}
