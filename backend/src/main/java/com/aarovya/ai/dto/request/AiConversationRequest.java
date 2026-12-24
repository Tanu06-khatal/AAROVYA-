package com.aarovya.ai.dto.request;


public class AiConversationRequest {
    private Long patientId;

    private String title;

    private String language;

    public AiConversationRequest() {
    }

    public AiConversationRequest(Long patientId, String title, String language) {
        this.patientId = patientId;
        this.title = title;
        this.language = language;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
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
}
