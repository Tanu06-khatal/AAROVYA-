package com.aarovya.record.dto.response;

import java.time.OffsetDateTime;
import com.aarovya.record.enums.AuthenticityStatus;

public class RecordVersionResponse {

    private Long recordVersionId;

    private Long recordId;

    private Integer versionNumber;

    private String fileName;

    private String fileType;

    private Long fileSize;

    private String checksum;

    private AuthenticityStatus authenticityStatus;

    private Long createdBy;

    private OffsetDateTime createdAt;

    public RecordVersionResponse() {
    }

    public RecordVersionResponse(Long recordVersionId, Long recordId, Integer versionNumber, String fileName,
            String fileType, Long fileSize, String checksum, AuthenticityStatus authenticityStatus,
            Long createdBy, OffsetDateTime createdAt) {
        this.recordVersionId = recordVersionId;
        this.recordId = recordId;
        this.versionNumber = versionNumber;
        this.fileName = fileName;
        this.fileType = fileType;
        this.fileSize = fileSize;
        this.checksum = checksum;
        this.authenticityStatus = authenticityStatus;
        this.createdBy = createdBy;
        this.createdAt = createdAt;
    }

    public Long getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(Long recordVersionId) {
        this.recordVersionId = recordVersionId;
    }

    public Long getRecordId() {
        return recordId;
    }

    public void setRecordId(Long recordId) {
        this.recordId = recordId;
    }

    public Integer getVersionNumber() {
        return versionNumber;
    }

    public void setVersionNumber(Integer versionNumber) {
        this.versionNumber = versionNumber;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getChecksum() {
        return checksum;
    }

    public void setChecksum(String checksum) {
        this.checksum = checksum;
    }

    public AuthenticityStatus getAuthenticityStatus() {
        return authenticityStatus;
    }

    public void setAuthenticityStatus(AuthenticityStatus authenticityStatus) {
        this.authenticityStatus = authenticityStatus;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Long createdBy) {
        this.createdBy = createdBy;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
