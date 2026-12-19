package com.aarovya.ai.dto.internal;


public class AiSubmitRequest {
    private String jobId;

    private String taskType;

    private AiSourceManifest sourceManifest;

    private String language;

    public AiSubmitRequest() {
    }

    public AiSubmitRequest(String jobId, String taskType, AiSourceManifest sourceManifest, String language) {
        this.jobId = jobId;
        this.taskType = taskType;
        this.sourceManifest = sourceManifest;
        this.language = language;
    }

    public String getJobId() {
        return jobId;
    }

    public void setJobId(String jobId) {
        this.jobId = jobId;
    }

    public String getTaskType() {
        return taskType;
    }

    public void setTaskType(String taskType) {
        this.taskType = taskType;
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
}
