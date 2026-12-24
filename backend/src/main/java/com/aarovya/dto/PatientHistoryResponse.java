package com.aarovya.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

import com.aarovya.entities.PatientHistory;

public class PatientHistoryResponse {

    private Long historyId;
    private Long patientProfileId;
    private Long previousHistoryId;
    private String historyType;
    private String title;
    private String description;
    private LocalDate eventDate;
    private Long createdBy;
    private OffsetDateTime createdAt;

    public PatientHistoryResponse(PatientHistory history) {

        this.historyId = history.getHistoryId();

        this.patientProfileId = history.getPatientProfile()
                .getPatientProfileId();

        if (history.getPreviousHistory() != null) {

            this.previousHistoryId = history.getPreviousHistory()
                    .getHistoryId();
        }

        this.historyType = history.getHistoryType();
        this.title = history.getTitle();
        this.description = history.getDescription();
        this.eventDate = history.getEventDate();
        this.createdBy = history.getCreatedBy().getUserId();
        this.createdAt = history.getCreatedAt();
    }

    public Long getHistoryId() {
        return historyId;
    }

    public Long getPatientProfileId() {
        return patientProfileId;
    }

    public Long getPreviousHistoryId() {
        return previousHistoryId;
    }

    public String getHistoryType() {
        return historyType;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getEventDate() {
        return eventDate;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }
}