
package com.aarovya.medication.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

import com.aarovya.medication.enums.ScheduleStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class MedicationScheduleUpdateRequest {


    private LocalTime doseTime;


    @Size(max = 50,
          message = "Timezone cannot exceed 50 characters")
    private String timezone;


    @Size(max = 50,
          message = "Frequency cannot exceed 50 characters")
    @Pattern(regexp = "DAILY",
             message = "Only DAILY frequency is supported in MVP")
    private String frequency;


    private LocalDate effectiveFrom;


    private LocalDate effectiveUntil;


    private ScheduleStatus status;


    // Default constructor

    public MedicationScheduleUpdateRequest() {

    }


    // Parameterized constructor

    public MedicationScheduleUpdateRequest(
            LocalTime doseTime,
            String timezone,
            String frequency,
            LocalDate effectiveFrom,
            LocalDate effectiveUntil,
            ScheduleStatus status) {

        this.doseTime = doseTime;
        this.timezone = timezone;
        this.frequency = frequency;
        this.effectiveFrom = effectiveFrom;
        this.effectiveUntil = effectiveUntil;
        this.status = status;
    }


    // Custom validation

    @JsonIgnore
    @AssertTrue(message = "Invalid timezone")
    public boolean isTimezoneValid() {

        if (timezone == null) {
            return true;
        }

        return ZoneId.getAvailableZoneIds()
                .contains(timezone);
    }


    @JsonIgnore
    @AssertTrue(message = "Effective until cannot be before effective from")
    public boolean isEffectiveDateRangeValid() {

        if (effectiveFrom == null
                || effectiveUntil == null) {

            return true;
        }

        return !effectiveUntil.isBefore(effectiveFrom);
    }


    // Getters and setters

    public LocalTime getDoseTime() {
        return doseTime;
    }

    public void setDoseTime(LocalTime doseTime) {
        this.doseTime = doseTime;
    }


    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }


    public String getFrequency() {
        return frequency;
    }

    public void setFrequency(String frequency) {
        this.frequency = frequency;
    }


    public LocalDate getEffectiveFrom() {
        return effectiveFrom;
    }

    public void setEffectiveFrom(
            LocalDate effectiveFrom) {

        this.effectiveFrom = effectiveFrom;
    }


    public LocalDate getEffectiveUntil() {
        return effectiveUntil;
    }

    public void setEffectiveUntil(
            LocalDate effectiveUntil) {

        this.effectiveUntil = effectiveUntil;
    }


    public ScheduleStatus getStatus() {
        return status;
    }

    public void setStatus(ScheduleStatus status) {
        this.status = status;
    }

}
