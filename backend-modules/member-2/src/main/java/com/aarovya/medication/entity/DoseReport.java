
package com.aarovya.medication.entity;

import java.time.OffsetDateTime;

import com.aarovya.medication.enums.DoseStatus;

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
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "\"doseReports\"",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"schedule_id", "scheduled_at"}
        )
    }
)
public class DoseReport {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "dose_report_id")
    private Long doseReportId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "schedule_id", nullable = false)
    private MedicationSchedule schedule;

    @Column(name = "scheduled_at", nullable = false)
    private OffsetDateTime scheduledAt;

    @Column(name = "reported_by", nullable = false)
    private Long reportedBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "dose_status", nullable = false,
            length = 20)
    private DoseStatus doseStatus;

    @Column(name = "reported_at", nullable = false,
            updatable = false)
    private OffsetDateTime reportedAt;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;


    // Default constructor

    public DoseReport() {

    }


    // Parameterized constructor

    public DoseReport(MedicationSchedule schedule,
                      OffsetDateTime scheduledAt,
                      Long reportedBy,
                      DoseStatus doseStatus,
                      String notes) {

        this.schedule = schedule;
        this.scheduledAt = scheduledAt;
        this.reportedBy = reportedBy;
        this.doseStatus = doseStatus;
        this.notes = notes;

    }


    // Set reporting timestamp before insertion

    @PrePersist
    public void onCreate() {

        if (reportedAt == null) {
            reportedAt = OffsetDateTime.now();
        }

    }


    // Getters and setters

    public Long getDoseReportId() {
        return doseReportId;
    }

    public void setDoseReportId(Long doseReportId) {
        this.doseReportId = doseReportId;
    }

    public MedicationSchedule getSchedule() {
        return schedule;
    }

    public void setSchedule(MedicationSchedule schedule) {
        this.schedule = schedule;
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
