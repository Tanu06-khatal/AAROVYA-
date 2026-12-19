package com.aarovya.ai.dto.internal;


public class AiChatRequest {
    private String conversationId;

    private String message;

    private AiSourceManifest sourceManifest;

    private String language;

    private String requestId;

    public AiChatRequest() {
    }

    public AiChatRequest(String conversationId, String message, AiSourceManifest sourceManifest, String language, String requestId) {
        this.conversationId = conversationId;
        this.message = message;
        this.sourceManifest = sourceManifest;
        this.language = language;
        this.requestId = requestId;
    }

    public String getConversationId() {
        return conversationId;
    }

    public void setConversationId(String conversationId) {
        this.conversationId = conversationId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public AiSourceManifest getSourceManifest() {
        return sourceManifest;
    }

    public void setSourceManifest(AiSourceManifest sourceManifest) {
        this.sourceManifest = sourceManifest;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }
}
