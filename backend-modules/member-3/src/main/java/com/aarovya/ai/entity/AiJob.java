package com.aarovya.ai.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import com.aarovya.ai.enums.*;

@Entity
@Table(name = "\"aiJobs\"")
public class AiJob {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "job_id")
    private Long jobId;

    @Column(name = "record_version_id", nullable = false, updatable = false)
    private Long recordVersionId;

    @Column(name = "requested_by", nullable = false, updatable = false)
    private Long requestedBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "task_type", length = 50, nullable = false, updatable = false)
    private AiTaskType taskType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20, nullable = false)
    private AiJobStatus status;

    @Column(name = "error_code", length = 50)
    private String errorCode;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "completed_at")
    private OffsetDateTime completedAt;

    public AiJob() {
    }

    public AiJob(Long jobId, Long recordVersionId, Long requestedBy, AiTaskType taskType, AiJobStatus status, String errorCode, OffsetDateTime createdAt, OffsetDateTime completedAt) {
        this.jobId = jobId;
        this.recordVersionId = recordVersionId;
        this.requestedBy = requestedBy;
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

    public Long getRequestedBy() {
        return requestedBy;
    }

    public void setRequestedBy(Long requestedBy) {
        this.requestedBy = requestedBy;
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
