
package com.aarovya.lab.dto;

import java.time.OffsetDateTime;
import java.util.Map;

import com.aarovya.lab.enums.LabResultStatus;

public class LabResultResponse {


    private Long resultId;

    private Long bookingId;

    private Long patientId;

    private Long labId;

    private Long testId;

    private String testName;

    private Long recordVersionId;

    private Long previousResultId;

    private Map<String, Object> resultData;

    private LabResultStatus status;

    private Long createdBy;

    private Long validatedBy;

    private OffsetDateTime validatedAt;

    private OffsetDateTime publishedAt;

    private OffsetDateTime createdAt;


    // Default constructor

    public LabResultResponse() {

    }


    // Parameterized constructor

    public LabResultResponse(
            Long resultId,
            Long bookingId,
            Long patientId,
            Long labId,
            Long testId,
            String testName,
            Long recordVersionId,
            Long previousResultId,
            Map<String, Object> resultData,
            LabResultStatus status,
            Long createdBy,
            Long validatedBy,
            OffsetDateTime validatedAt,
            OffsetDateTime publishedAt,
            OffsetDateTime createdAt) {

        this.resultId = resultId;
        this.bookingId = bookingId;
        this.patientId = patientId;
        this.labId = labId;
        this.testId = testId;
        this.testName = testName;
        this.recordVersionId = recordVersionId;
        this.previousResultId = previousResultId;
        this.resultData = resultData;
        this.status = status;
        this.createdBy = createdBy;
        this.validatedBy = validatedBy;
        this.validatedAt = validatedAt;
        this.publishedAt = publishedAt;
        this.createdAt = createdAt;
    }


    // Getters and setters

    public Long getResultId() {
        return resultId;
    }

    public void setResultId(Long resultId) {
        this.resultId = resultId;
    }


    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }


    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }


    public Long getLabId() {
        return labId;
    }

    public void setLabId(Long labId) {
        this.labId = labId;
    }


    public Long getTestId() {
        return testId;
    }

    public void setTestId(Long testId) {
        this.testId = testId;
    }


    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }


    public Long getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(
            Long recordVersionId) {

        this.recordVersionId = recordVersionId;
    }


    public Long getPreviousResultId() {
        return previousResultId;
    }

    public void setPreviousResultId(
            Long previousResultId) {

        this.previousResultId = previousResultId;
    }


    public Map<String, Object> getResultData() {
        return resultData;
    }

    public void setResultData(
            Map<String, Object> resultData) {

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

    public void setValidatedAt(
            OffsetDateTime validatedAt) {

        this.validatedAt = validatedAt;
    }


    public OffsetDateTime getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(
            OffsetDateTime publishedAt) {

        this.publishedAt = publishedAt;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }

}
