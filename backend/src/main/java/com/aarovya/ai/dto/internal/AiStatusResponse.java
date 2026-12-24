package com.aarovya.ai.dto.internal;

import com.aarovya.ai.enums.*;
import java.util.List;

public class AiStatusResponse {
    private String jobId;

    private AiJobStatus status;

    private List<String> artifactIds;

    private String errorCode;

    public AiStatusResponse() {
    }

    public AiStatusResponse(String jobId, AiJobStatus status, List<String> artifactIds, String errorCode) {
        this.jobId = jobId;
        this.status = status;
        this.artifactIds = artifactIds;
        this.errorCode = errorCode;
    }

    public String getJobId() {
        return jobId;
    }

    public void setJobId(String jobId) {
        this.jobId = jobId;
    }

    public AiJobStatus getStatus() {
        return status;
    }

    public void setStatus(AiJobStatus status) {
        this.status = status;
    }

    public List<String> getArtifactIds() {
        return artifactIds;
    }

    public void setArtifactIds(List<String> artifactIds) {
        this.artifactIds = artifactIds;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public void setErrorCode(String errorCode) {
        this.errorCode = errorCode;
    }
}
