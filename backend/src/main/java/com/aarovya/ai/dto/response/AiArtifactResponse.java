package com.aarovya.ai.dto.response;

import java.time.OffsetDateTime;
import com.fasterxml.jackson.databind.JsonNode;

public class AiArtifactResponse {
    private Long artifactId;

    private Long jobId;

    private String artifactType;

    private JsonNode content;

    private String modelVersion;

    private String language;

    private String reviewStatus;

    private OffsetDateTime createdAt;

    public AiArtifactResponse() {
    }

    public AiArtifactResponse(Long artifactId, Long jobId, String artifactType, JsonNode content, String modelVersion, String language, String reviewStatus, OffsetDateTime createdAt) {
        this.artifactId = artifactId;
        this.jobId = jobId;
        this.artifactType = artifactType;
        this.content = content;
        this.modelVersion = modelVersion;
        this.language = language;
        this.reviewStatus = reviewStatus;
        this.createdAt = createdAt;
    }

    public Long getArtifactId() {
        return artifactId;
    }

    public void setArtifactId(Long artifactId) {
        this.artifactId = artifactId;
    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }

    public String getArtifactType() {
        return artifactType;
    }

    public void setArtifactType(String artifactType) {
        this.artifactType = artifactType;
    }

    public JsonNode getContent() {
        return content;
    }

    public void setContent(JsonNode content) {
        this.content = content;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getReviewStatus() {
        return reviewStatus;
    }

    public void setReviewStatus(String reviewStatus) {
        this.reviewStatus = reviewStatus;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
