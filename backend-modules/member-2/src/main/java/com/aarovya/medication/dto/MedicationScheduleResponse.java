
package com.aarovya.medication.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.aarovya.medication.enums.ScheduleStatus;

public class MedicationScheduleResponse {


    private Long scheduleId;

    private Long medicationId;

    private Long previousScheduleId;

    private LocalTime doseTime;

    private String timezone;

    private String frequency;

    private LocalDate effectiveFrom;

    private LocalDate effectiveUntil;

    private ScheduleStatus status;


    // Default constructor

    public MedicationScheduleResponse() {

    }


    // Parameterized constructor

    public MedicationScheduleResponse(
            Long scheduleId,
            Long medicationId,
            Long previousScheduleId,
            LocalTime doseTime,
            String timezone,
            String frequency,
            LocalDate effectiveFrom,
            LocalDate effectiveUntil,
            ScheduleStatus status) {

        this.scheduleId = scheduleId;
        this.medicationId = medicationId;
        this.previousScheduleId = previousScheduleId;
        this.doseTime = doseTime;
        this.timezone = timezone;
        this.frequency = frequency;
        this.effectiveFrom = effectiveFrom;
        this.effectiveUntil = effectiveUntil;
        this.status = status;
    }


    // Getters and setters

    public Long getScheduleId() {
        return scheduleId;
    }

    public void setScheduleId(Long scheduleId) {
        this.scheduleId = scheduleId;
    }


    public Long getMedicationId() {
        return medicationId;
    }

    public void setMedicationId(Long medicationId) {
        this.medicationId = medicationId;
    }


    public Long getPreviousScheduleId() {
        return previousScheduleId;
    }

    public void setPreviousScheduleId(
            Long previousScheduleId) {

        this.previousScheduleId = previousScheduleId;
    }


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
