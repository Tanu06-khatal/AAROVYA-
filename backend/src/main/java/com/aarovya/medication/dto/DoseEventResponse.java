
package com.aarovya.medication.dto;

import java.time.OffsetDateTime;

public class DoseEventResponse {


    private Long doseReportId;

    private Long scheduleId;

    private Long medicationId;

    private Long patientId;

    private String medicineName;

    private String dosage;

    private String timezone;

    private OffsetDateTime scheduledAt;

    private String doseStatus;

    private OffsetDateTime reportedAt;

    private String notes;


    // Default constructor

    public DoseEventResponse() {

    }


    // Parameterized constructor

    public DoseEventResponse(
            Long doseReportId,
            Long scheduleId,
            Long medicationId,
            Long patientId,
            String medicineName,
            String dosage,
            String timezone,
            OffsetDateTime scheduledAt,
            String doseStatus,
            OffsetDateTime reportedAt,
            String notes) {

        this.doseReportId = doseReportId;
        this.scheduleId = scheduleId;
        this.medicationId = medicationId;
        this.patientId = patientId;
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.timezone = timezone;
        this.scheduledAt = scheduledAt;
        this.doseStatus = doseStatus;
        this.reportedAt = reportedAt;
        this.notes = notes;
    }


    // Getters and setters

    public Long getDoseReportId() {
        return doseReportId;
    }

    public void setDoseReportId(Long doseReportId) {
        this.doseReportId = doseReportId;
    }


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


    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }


    public String getMedicineName() {
        return medicineName;
    }

    public void setMedicineName(String medicineName) {
        this.medicineName = medicineName;
    }


    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }


    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }


    public OffsetDateTime getScheduledAt() {
        return scheduledAt;
    }

    public void setScheduledAt(
            OffsetDateTime scheduledAt) {

        this.scheduledAt = scheduledAt;
    }


    public String getDoseStatus() {
        return doseStatus;
    }

    public void setDoseStatus(String doseStatus) {
        this.doseStatus = doseStatus;
    }


    public OffsetDateTime getReportedAt() {
        return reportedAt;
    }

    public void setReportedAt(
            OffsetDateTime reportedAt) {

        this.reportedAt = reportedAt;
    }


    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

}
