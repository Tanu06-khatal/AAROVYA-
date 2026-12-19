
package com.aarovya.doctor.dto;

import java.time.OffsetDateTime;

import com.aarovya.doctor.enums.ConsultationMode;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import com.fasterxml.jackson.annotation.JsonIgnore;

public class AvailabilityRequest {


    @NotNull(message = "Start time is required")
    @Future(message = "Start time must be in the future")
    private OffsetDateTime startTime;


    @NotNull(message = "End time is required")
    @Future(message = "End time must be in the future")
    private OffsetDateTime endTime;


    @NotNull(message = "Consultation mode is required")
    private ConsultationMode consultationMode;


    // Default constructor

    public AvailabilityRequest() {

    }


    // Parameterized constructor

    public AvailabilityRequest(
            OffsetDateTime startTime,
            OffsetDateTime endTime,
            ConsultationMode consultationMode) {

        this.startTime = startTime;
        this.endTime = endTime;
        this.consultationMode = consultationMode;
    }


    // Cross-field validation

    @JsonIgnore
    @AssertTrue(message = "End time must be after start time")
    public boolean isTimeRangeValid() {

        if (startTime == null || endTime == null) {
            return true;
        }

        return endTime.isAfter(startTime);
    }


    // Getters and setters

    public OffsetDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(OffsetDateTime startTime) {
        this.startTime = startTime;
    }


    public OffsetDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(OffsetDateTime endTime) {
        this.endTime = endTime;
    }


    public ConsultationMode getConsultationMode() {
        return consultationMode;
    }

    public void setConsultationMode(
            ConsultationMode consultationMode) {

        this.consultationMode = consultationMode;
    }

}
