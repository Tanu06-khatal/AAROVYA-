package com.aarovya.timeline.dto.response;

import java.time.OffsetDateTime;

public class TimelineResponse {

    private Long timelineId;
    private Long patientId;
    private Long recordId;
    private String eventType;
    private String title;
    private String description;
    private OffsetDateTime eventDate;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public TimelineResponse() {
    }

    public TimelineResponse(Long timelineId, Long patientId, Long recordId, String eventType, String title,
            String description, OffsetDateTime eventDate, OffsetDateTime createdAt, OffsetDateTime updatedAt) {
        this.timelineId = timelineId;
        this.patientId = patientId;
        this.recordId = recordId;
        this.eventType = eventType;
        this.title = title;
        this.description = description;
        this.eventDate = eventDate;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getTimelineId() {
        return timelineId;
    }

    public void setTimelineId(Long timelineId) {
        this.timelineId = timelineId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public Long getRecordId() {
        return recordId;
    }

    public void setRecordId(Long recordId) {
        this.recordId = recordId;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public OffsetDateTime getEventDate() {
        return eventDate;
    }

    public void setEventDate(OffsetDateTime eventDate) {
        this.eventDate = eventDate;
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
