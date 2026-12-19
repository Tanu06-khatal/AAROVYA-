
package com.aarovya.lab.entity;

import java.time.OffsetDateTime;
import java.util.Map;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.aarovya.lab.enums.LabResultStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "\"labResults\"")
public class LabResult {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "result_id")
    private Long resultId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private LabBooking booking;

    @Column(name = "record_version_id")
    private Long recordVersionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_result_id")
    private LabResult previousResult;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "result_data", nullable = false,
            columnDefinition = "jsonb")
    private Map<String, Object> resultData;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private LabResultStatus status = LabResultStatus.DRAFT;

    @Column(name = "created_by", nullable = false)
    private Long createdBy;

    @Column(name = "validated_by")
    private Long validatedBy;

    @Column(name = "validated_at")
    private OffsetDateTime validatedAt;

    @Column(name = "published_at")
    private OffsetDateTime publishedAt;

    @Column(name = "created_at", nullable = false,
            updatable = false)
    private OffsetDateTime createdAt;


    // Default constructor

    public LabResult() {

    }


    // Parameterized constructor

    public LabResult(LabBooking booking,
                     Map<String, Object> resultData,
                     Long createdBy) {

        this.booking = booking;
        this.resultData = resultData;
        this.createdBy = createdBy;
        this.status = LabResultStatus.DRAFT;

    }


    // Constructor for revised laboratory result

    public LabResult(LabBooking booking,
                     LabResult previousResult,
                     Map<String, Object> resultData,
                     Long createdBy) {

        this.booking = booking;
        this.previousResult = previousResult;
        this.resultData = resultData;
        this.createdBy = createdBy;
        this.status = LabResultStatus.DRAFT;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }

        if (status == null) {
            status = LabResultStatus.DRAFT;
        }

    }


    // Getters and setters

    public Long getResultId() {
        return resultId;
    }

    public void setResultId(Long resultId) {
        this.resultId = resultId;
    }

    public LabBooking getBooking() {
        return booking;
    }

    public void setBooking(LabBooking booking) {
        this.booking = booking;
    }

    public Long getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(Long recordVersionId) {
        this.recordVersionId = recordVersionId;
    }

    public LabResult getPreviousResult() {
        return previousResult;
    }

    public void setPreviousResult(LabResult previousResult) {
        this.previousResult = previousResult;
    }

    public Map<String, Object> getResultData() {
        return resultData;
    }

    public void setResultData(Map<String, Object> resultData) {
        this.resultData = resultData;
    }

    public LabResultStatus getStatus() {
        return status;
    }

    public void setStatus(LabResultStatus status) {
        this.status = status;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(Long createdBy) {
        this.createdBy = createdBy;
    }

    public Long getValidatedBy() {
        return validatedBy;
    }

    public void setValidatedBy(Long validatedBy) {
        this.validatedBy = validatedBy;
    }

    public OffsetDateTime getValidatedAt() {
        return validatedAt;
    }

    public void setValidatedAt(OffsetDateTime validatedAt) {
        this.validatedAt = validatedAt;
    }

    public OffsetDateTime getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(OffsetDateTime publishedAt) {
        this.publishedAt = publishedAt;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
