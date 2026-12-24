package com.aarovya.record.dto.response;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import com.aarovya.record.enums.RecordStatus;

public class RecordResponse {

    private Long recordId;

    private Long patientId;

    private Long uploadedBy;

    private String title;

    private String recordType;

    private String description;

    private LocalDate recordDate;

    private String source;

    private RecordStatus status;

    private OffsetDateTime createdAt;

    private OffsetDateTime updatedAt;

    public RecordResponse() {
    }

    public RecordResponse(Long recordId, Long patientId, Long uploadedBy, String title, String recordType,
            String description, LocalDate recordDate, String source, RecordStatus status,
            OffsetDateTime createdAt, OffsetDateTime updatedAt) {
        this.recordId = recordId;
        this.patientId = patientId;
        this.uploadedBy = uploadedBy;
        this.title = title;
        this.recordType = recordType;
        this.description = description;
        this.recordDate = recordDate;
        this.source = source;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getRecordId() {
        return recordId;
    }

    public void setRecordId(Long recordId) {
        this.recordId = recordId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public Long getUploadedBy() {
        return uploadedBy;
    }

    public void setUploadedBy(Long uploadedBy) {
        this.uploadedBy = uploadedBy;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getRecordType() {
        return recordType;
    }

    public void setRecordType(String recordType) {
        this.recordType = recordType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getRecordDate() {
        return recordDate;
    }

    public void setRecordDate(LocalDate recordDate) {
        this.recordDate = recordDate;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public RecordStatus getStatus() {
        return status;
    }

    public void setStatus(RecordStatus status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

}
