package com.aarovya.ai.dto.response;

import java.time.OffsetDateTime;
import com.aarovya.ai.enums.*;

public class AiConversationResponse {
    private Long conversationId;

    private Long patientId;

    private Long createdBy;

    private String title;

    private String language;

    private AiConversationStatus status;

    private OffsetDateTime createdAt;

    public AiConversationResponse() {
    }

    public AiConversationResponse(Long conversationId, Long patientId, Long createdBy, String title, String language, AiConversationStatus status, OffsetDateTime createdAt) {
        this.conversationId = conversationId;
        this.patientId = patientId;
        this.createdBy = createdBy;
        this.title = title;
        this.language = language;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getConversationId() {
        return conversationId;
    }

    public void setConversationId(Long conversationId) {
        this.conversationId = conversationId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Long createdBy) {
        this.createdBy = createdBy;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public AiConversationStatus getStatus() {
        return status;
    }

    public void setStatus(AiConversationStatus status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
