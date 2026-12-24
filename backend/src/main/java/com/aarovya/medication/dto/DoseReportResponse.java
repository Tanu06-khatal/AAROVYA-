
package com.aarovya.medication.dto;

import java.time.OffsetDateTime;

import com.aarovya.medication.enums.DoseStatus;

public class DoseReportResponse {


    private Long doseReportId;

    private Long scheduleId;

    private Long medicationId;

    private Long patientId;

    private String medicineName;

    private OffsetDateTime scheduledAt;

    private Long reportedBy;

    private DoseStatus doseStatus;

    private OffsetDateTime reportedAt;

    private String notes;


    // Default constructor

    public DoseReportResponse() {

    }


    // Parameterized constructor

    public DoseReportResponse(
            Long doseReportId,
            Long scheduleId,
            Long medicationId,
            Long patientId,
            String medicineName,
            OffsetDateTime scheduledAt,
            Long reportedBy,
            DoseStatus doseStatus,
            OffsetDateTime reportedAt,
            String notes) {

        this.doseReportId = doseReportId;
        this.scheduleId = scheduleId;
        this.medicationId = medicationId;
        this.patientId = patientId;
        this.medicineName = medicineName;
        this.scheduledAt = scheduledAt;
        this.reportedBy = reportedBy;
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


    public OffsetDateTime getScheduledAt() {
        return scheduledAt;
    }

    public void setScheduledAt(
            OffsetDateTime scheduledAt) {

        this.scheduledAt = scheduledAt;
    }


    public Long getReportedBy() {
        return reportedBy;
    }

    public void setReportedBy(Long reportedBy) {
        this.reportedBy = reportedBy;
    }


    public DoseStatus getDoseStatus() {
        return doseStatus;
    }

    public void setDoseStatus(DoseStatus doseStatus) {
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
