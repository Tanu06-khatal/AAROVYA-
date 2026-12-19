package com.aarovya.ai.dto.internal;

import java.util.List;

public class AiChatResponse {
    private String messageId;

    private String message;

    private List<AiCitation> citations;

    private String modelVersion;

    private List<String> limitations;

    private AiSourceDependencies sourceDependencies;

    public AiChatResponse() {
    }

    public AiChatResponse(String messageId, String message, List<AiCitation> citations, String modelVersion, List<String> limitations, AiSourceDependencies sourceDependencies) {
        this.messageId = messageId;
        this.message = message;
        this.citations = citations;
        this.modelVersion = modelVersion;
        this.limitations = limitations;
        this.sourceDependencies = sourceDependencies;
    }

    public String getMessageId() {
        return messageId;
    }

    public void setMessageId(String messageId) {
        this.messageId = messageId;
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

    public AiSourceDependencies getSourceDependencies() {
        return sourceDependencies;
    }

    public void setSourceDependencies(AiSourceDependencies sourceDependencies) {
        this.sourceDependencies = sourceDependencies;
    }
}
