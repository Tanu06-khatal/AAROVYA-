package com.aarovya.ai.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import com.aarovya.ai.enums.*;

@Entity
@Table(name = "\"aiConversations\"")
public class AiConversation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "conversation_id")
    private Long conversationId;

    @Column(name = "patient_id", nullable = false, updatable = false)
    private Long patientId;

    @Column(name = "created_by", nullable = false, updatable = false)
    private Long createdBy;

    @Column(name = "title", nullable = false, length = 200, updatable = false)
    private String title;

    @Column(name = "language", nullable = false, length = 10, updatable = false)
    private String language;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private AiConversationStatus status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    public AiConversation() {
    }

    public AiConversation(Long conversationId, Long patientId, Long createdBy, String title, String language, AiConversationStatus status, OffsetDateTime createdAt) {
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
