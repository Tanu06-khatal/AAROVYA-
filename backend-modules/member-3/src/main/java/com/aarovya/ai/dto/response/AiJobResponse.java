package com.aarovya.ai.dto.response;

import java.time.OffsetDateTime;
import com.aarovya.ai.enums.*;

public class AiJobResponse {
    private Long jobId;

    private Long recordVersionId;

    private AiTaskType taskType;

    private AiJobStatus status;

    private String errorCode;

    private OffsetDateTime createdAt;

    private OffsetDateTime completedAt;

    public AiJobResponse() {
    }

    public AiJobResponse(Long jobId, Long recordVersionId, AiTaskType taskType, AiJobStatus status, String errorCode, OffsetDateTime createdAt, OffsetDateTime completedAt) {
        this.jobId = jobId;
        this.recordVersionId = recordVersionId;
        this.taskType = taskType;
        this.status = status;
        this.errorCode = errorCode;
        this.createdAt = createdAt;
        this.completedAt = completedAt;
    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }

    public Long getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(Long recordVersionId) {
        this.recordVersionId = recordVersionId;
    }

    public AiTaskType getTaskType() {
        return taskType;
    }

    public void setTaskType(AiTaskType taskType) {
        this.taskType = taskType;
    }

    public AiJobStatus getStatus() {
        return status;
    }

    public void setStatus(AiJobStatus status) {
        this.status = status;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public void setErrorCode(String errorCode) {
        this.errorCode = errorCode;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(OffsetDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
