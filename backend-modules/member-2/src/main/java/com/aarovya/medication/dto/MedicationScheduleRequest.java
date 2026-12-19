
package com.aarovya.medication.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class MedicationScheduleRequest {


    @NotNull(message = "Dose time is required")
    private LocalTime doseTime;


    @NotBlank(message = "Timezone is required")
    @Size(max = 50,
          message = "Timezone cannot exceed 50 characters")
    private String timezone;


    @NotBlank(message = "Frequency is required")
    @Size(max = 50,
          message = "Frequency cannot exceed 50 characters")
    @Pattern(regexp = "DAILY",
             message = "Only DAILY frequency is supported in MVP")
    private String frequency;


    @NotNull(message = "Effective from date is required")
    private LocalDate effectiveFrom;


    private LocalDate effectiveUntil;


    // Default constructor

    public MedicationScheduleRequest() {

    }


    // Parameterized constructor

    public MedicationScheduleRequest(
            LocalTime doseTime,
            String timezone,
            String frequency,
            LocalDate effectiveFrom,
            LocalDate effectiveUntil) {

        this.doseTime = doseTime;
        this.timezone = timezone;
        this.frequency = frequency;
        this.effectiveFrom = effectiveFrom;
        this.effectiveUntil = effectiveUntil;
    }


    // Custom validation

    @JsonIgnore
    @AssertTrue(message = "Invalid timezone")
    public boolean isTimezoneValid() {

        if (timezone == null || timezone.isBlank()) {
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

}
