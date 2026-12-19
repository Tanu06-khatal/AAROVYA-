
package com.aarovya.medication.entity;

import java.time.LocalDate;
import java.time.LocalTime;

import com.aarovya.medication.enums.ScheduleStatus;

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
@Table(name = "\"medicationSchedules\"")
public class MedicationSchedule {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "schedule_id")
    private Long scheduleId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "medication_id", nullable = false)
    private Medication medication;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "previous_schedule_id")
    private MedicationSchedule previousSchedule;

    @Column(name = "dose_time", nullable = false)
    private LocalTime doseTime;

    @Column(name = "timezone", nullable = false,
            length = 50)
    private String timezone;

    @Column(name = "frequency", nullable = false,
            length = 50)
    private String frequency;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "effective_until")
    private LocalDate effectiveUntil;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false,
            length = 20)
    private ScheduleStatus status =
            ScheduleStatus.ACTIVE;


    // Default constructor

    public MedicationSchedule() {

    }


    // Parameterized constructor

    public MedicationSchedule(Medication medication,
                              LocalTime doseTime,
                              String timezone,
                              String frequency,
                              LocalDate effectiveFrom,
                              LocalDate effectiveUntil) {

        this.medication = medication;
        this.doseTime = doseTime;
        this.timezone = timezone;
        this.frequency = frequency;
        this.effectiveFrom = effectiveFrom;
        this.effectiveUntil = effectiveUntil;
        this.status = ScheduleStatus.ACTIVE;

    }


    // Constructor for revised medication schedule

    public MedicationSchedule(
            Medication medication,
            MedicationSchedule previousSchedule,
            LocalTime doseTime,
            String timezone,
            String frequency,
            LocalDate effectiveFrom,
            LocalDate effectiveUntil) {

        this.medication = medication;
        this.previousSchedule = previousSchedule;
        this.doseTime = doseTime;
        this.timezone = timezone;
        this.frequency = frequency;
        this.effectiveFrom = effectiveFrom;
        this.effectiveUntil = effectiveUntil;
        this.status = ScheduleStatus.ACTIVE;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (status == null) {
            status = ScheduleStatus.ACTIVE;
        }

    }


    // Getters and setters

    public Long getScheduleId() {
        return scheduleId;
    }

    public void setScheduleId(Long scheduleId) {
        this.scheduleId = scheduleId;
    }

    public Medication getMedication() {
        return medication;
    }

    public void setMedication(Medication medication) {
        this.medication = medication;
    }

    public MedicationSchedule getPreviousSchedule() {
        return previousSchedule;
    }

    public void setPreviousSchedule(
            MedicationSchedule previousSchedule) {

        this.previousSchedule = previousSchedule;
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
