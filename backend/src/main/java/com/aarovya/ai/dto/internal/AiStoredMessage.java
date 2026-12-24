package com.aarovya.ai.dto.internal;

import com.aarovya.ai.dto.response.AiMessageResponse;

public class AiStoredMessage {
    private Long conversationId;

    private AiMessageResponse message;

    private AiSourceDependencies sourceDependencies;

    public AiStoredMessage() {
    }

    public AiStoredMessage(Long conversationId, AiMessageResponse message, AiSourceDependencies sourceDependencies) {
        this.conversationId = conversationId;
        this.message = message;
        this.sourceDependencies = sourceDependencies;
    }

    public Long getConversationId() {
        return conversationId;
    }

    public void setConversationId(Long conversationId) {
        this.conversationId = conversationId;
    }

    public AiMessageResponse getMessage() {
        return message;
    }

    public void setMessage(AiMessageResponse message) {
        this.message = message;
    }

    public AiSourceDependencies getSourceDependencies() {
        return sourceDependencies;
    }

    public void setSourceDependencies(AiSourceDependencies sourceDependencies) {
        this.sourceDependencies = sourceDependencies;
    }
}
