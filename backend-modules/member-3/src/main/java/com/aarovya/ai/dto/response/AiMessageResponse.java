package com.aarovya.ai.dto.response;

import java.time.OffsetDateTime;
import java.util.List;
import com.aarovya.ai.dto.internal.AiCitation;

public class AiMessageResponse {
    private Long messageId;

    private String senderType;

    private String message;

    private List<AiCitation> citations;

    private String modelVersion;

    private List<String> limitations;

    private OffsetDateTime createdAt;

    public AiMessageResponse() {
    }

    public AiMessageResponse(Long messageId, String senderType, String message, List<AiCitation> citations, String modelVersion, List<String> limitations, OffsetDateTime createdAt) {
        this.messageId = messageId;
        this.senderType = senderType;
        this.message = message;
        this.citations = citations;
        this.modelVersion = modelVersion;
        this.limitations = limitations;
        this.createdAt = createdAt;
    }

    public Long getMessageId() {
        return messageId;
    }

    public void setMessageId(Long messageId) {
        this.messageId = messageId;
    }

    public String getSenderType() {
        return senderType;
    }

    public void setSenderType(String senderType) {
        this.senderType = senderType;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<AiCitation> getCitations() {
        return citations;
    }

    public void setCitations(List<AiCitation> citations) {
        this.citations = citations;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public List<String> getLimitations() {
        return limitations;
    }

    public void setLimitations(List<String> limitations) {
        this.limitations = limitations;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
