
package com.aarovya.medication.entity;

import java.time.OffsetDateTime;

import com.aarovya.medication.enums.ReminderStatus;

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
    name = "\"medicationReminders\"",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"schedule_id", "reminder_time"}
        )
    }
)
public class MedicationReminder {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "reminder_id")
    private Long reminderId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "schedule_id", nullable = false)
    private MedicationSchedule schedule;

    @Column(name = "reminder_time", nullable = false)
    private OffsetDateTime reminderTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false,
            length = 20)
    private ReminderStatus status =
            ReminderStatus.PENDING;

    @Column(name = "sent_at")
    private OffsetDateTime sentAt;


    // Default constructor

    public MedicationReminder() {

    }


    // Parameterized constructor

    public MedicationReminder(
            MedicationSchedule schedule,
            OffsetDateTime reminderTime) {

        this.schedule = schedule;
        this.reminderTime = reminderTime;
        this.status = ReminderStatus.PENDING;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (status == null) {
            status = ReminderStatus.PENDING;
        }

    }


    // Getters and setters

    public Long getReminderId() {
        return reminderId;
    }

    public void setReminderId(Long reminderId) {
        this.reminderId = reminderId;
    }

    public MedicationSchedule getSchedule() {
        return schedule;
    }

    public void setSchedule(MedicationSchedule schedule) {
        this.schedule = schedule;
    }

    public OffsetDateTime getReminderTime() {
        return reminderTime;
    }

    public void setReminderTime(
            OffsetDateTime reminderTime) {

        this.reminderTime = reminderTime;
    }

    public ReminderStatus getStatus() {
        return status;
    }

    public void setStatus(ReminderStatus status) {
        this.status = status;
    }

    public OffsetDateTime getSentAt() {
        return sentAt;
    }

    public void setSentAt(OffsetDateTime sentAt) {
        this.sentAt = sentAt;
    }

}
