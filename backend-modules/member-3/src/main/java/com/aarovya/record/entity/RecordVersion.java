package com.aarovya.record.entity;

import java.time.OffsetDateTime;
import jakarta.persistence.*;
import com.aarovya.record.enums.AuthenticityStatus;

@Entity
@Table(name = "\"recordVersions\"", uniqueConstraints = @UniqueConstraint(columnNames = {"record_id", "version_number"}))
public class RecordVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "record_version_id")
    private Long recordVersionId;

    @Column(name = "record_id", nullable = false, updatable = false)
    private Long recordId;

    @Column(name = "version_number", nullable = false, updatable = false)
    private Integer versionNumber;

    @Column(name = "file_name", nullable = false, length = 255, updatable = false)
    private String fileName;

    @Column(name = "storage_key", nullable = false, unique = true, columnDefinition = "TEXT", updatable = false)
    private String storageKey;

    @Column(name = "file_type", nullable = false, length = 100, updatable = false)
    private String fileType;

    @Column(name = "file_size", nullable = false, updatable = false)
    private Long fileSize;

    @Column(name = "checksum", nullable = false, length = 64, updatable = false)
    private String checksum;

    @Enumerated(EnumType.STRING)
    @Column(name = "authenticity_status", nullable = false, length = 20)
    private AuthenticityStatus authenticityStatus;

    @Column(name = "created_by", nullable = false, updatable = false)
    private Long createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    public RecordVersion() {
    }

    public RecordVersion(Long recordId, Integer versionNumber, String fileName, String storageKey,
            String fileType, Long fileSize, String checksum, AuthenticityStatus authenticityStatus,
            Long createdBy, OffsetDateTime createdAt) {
        this.recordId = recordId;
        this.versionNumber = versionNumber;
        this.fileName = fileName;
        this.storageKey = storageKey;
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

    public String getStorageKey() {
        return storageKey;
    }

    public void setStorageKey(String storageKey) {
        this.storageKey = storageKey;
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
