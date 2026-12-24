
package com.aarovya.medication.dto;

import java.time.OffsetDateTime;

import com.aarovya.medication.enums.DoseStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

public class DoseReportRequest {


    @NotNull(message = "Scheduled dose time is required")
    @PastOrPresent(message = "Future doses cannot be reported")
    private OffsetDateTime scheduledAt;


    @NotNull(message = "Dose status is required")
    private DoseStatus doseStatus;


    @Size(max = 2000,
          message = "Notes cannot exceed 2000 characters")
    private String notes;


    // Default constructor

    public DoseReportRequest() {

    }


    // Parameterized constructor

    public DoseReportRequest(
            OffsetDateTime scheduledAt,
            DoseStatus doseStatus,
            String notes) {

        this.scheduledAt = scheduledAt;
        this.doseStatus = doseStatus;
        this.notes = notes;
    }


    // Getters and setters

    public OffsetDateTime getScheduledAt() {
        return scheduledAt;
    }

    public void setScheduledAt(
            OffsetDateTime scheduledAt) {

        this.scheduledAt = scheduledAt;
    }


    public DoseStatus getDoseStatus() {
        return doseStatus;
    }

    public void setDoseStatus(DoseStatus doseStatus) {
        this.doseStatus = doseStatus;
    }


    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

}
