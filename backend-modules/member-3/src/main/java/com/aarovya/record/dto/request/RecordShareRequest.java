package com.aarovya.record.dto.request;

import java.time.OffsetDateTime;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.*;

public class RecordShareRequest {

    @NotNull
    @Positive
    private Long recipientId;

    @NotBlank
    @Size(max = 300)
    private String purpose;

    @NotNull
    private JsonNode permissions;

    @NotNull
    @Future
    private OffsetDateTime expiresAt;

    public RecordShareRequest() {
    }

    public RecordShareRequest(Long recipientId, String purpose, JsonNode permissions,
            OffsetDateTime expiresAt) {
        this.recipientId = recipientId;
        this.purpose = purpose;
        this.permissions = permissions;
        this.expiresAt = expiresAt;
    }

    public Long getRecipientId() {
        return recipientId;
    }

    public void setRecipientId(Long recipientId) {
        this.recipientId = recipientId;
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

    public OffsetDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(OffsetDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

}
