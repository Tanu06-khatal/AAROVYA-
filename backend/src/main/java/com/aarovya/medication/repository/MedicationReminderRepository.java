
package com.aarovya.medication.repository;

import java.time.OffsetDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.medication.entity.MedicationReminder;
import com.aarovya.medication.enums.ReminderStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface MedicationReminderRepository
        extends JpaRepository<MedicationReminder, Long> {


    // Find reminders of a medication schedule

    Page<MedicationReminder>
        findBySchedule_ScheduleIdOrderByReminderTimeDesc(
            Long scheduleId,
            Pageable pageable);


    // Find schedule reminders by status

    Page<MedicationReminder>
        findBySchedule_ScheduleIdAndStatusOrderByReminderTimeAsc(
            Long scheduleId,
            ReminderStatus status,
            Pageable pageable);


    // Find reminders belonging to a patient

    Page<MedicationReminder>
        findBySchedule_Medication_PatientIdOrderByReminderTimeDesc(
            Long patientId,
            Pageable pageable);


    // Find patient reminders by status

    Page<MedicationReminder>
        findBySchedule_Medication_PatientIdAndStatusOrderByReminderTimeAsc(
            Long patientId,
            ReminderStatus status,
            Pageable pageable);


    // Find reminder belonging to a patient

    Optional<MedicationReminder>
        findByReminderIdAndSchedule_Medication_PatientId(
            Long reminderId,
            Long patientId);


    // Find reminder for a specific scheduled time

    Optional<MedicationReminder>
        findBySchedule_ScheduleIdAndReminderTime(
            Long scheduleId,
            OffsetDateTime reminderTime);


    // Prevent duplicate reminders

    boolean existsBySchedule_ScheduleIdAndReminderTime(
            Long scheduleId,
            OffsetDateTime reminderTime);


    // Find reminders due for processing

    Page<MedicationReminder>
        findByStatusAndReminderTimeLessThanEqualOrderByReminderTimeAscReminderIdAsc(
            ReminderStatus status,
            OffsetDateTime currentTime,
            Pageable pageable);


    // Find upcoming patient reminders

    @Query("""
        SELECT r
        FROM MedicationReminder r
        WHERE r.schedule.medication.patientId = :patientId
          AND r.status = :status
          AND r.reminderTime >= :currentTime
        ORDER BY r.reminderTime ASC, r.reminderId ASC
        """)
    Page<MedicationReminder> findUpcomingPatientReminders(

            @Param("patientId")
            Long patientId,

            @Param("status")
            ReminderStatus status,

            @Param("currentTime")
            OffsetDateTime currentTime,

            Pageable pageable);


    // Count patient reminders by status

    long countBySchedule_Medication_PatientIdAndStatus(
            Long patientId,
            ReminderStatus status);


    // Count reminders by status

    long countByStatus(
            ReminderStatus status);


    // Lock reminder during processing

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT r
        FROM MedicationReminder r
        WHERE r.reminderId = :reminderId
        """)
    Optional<MedicationReminder> findByIdForUpdate(

            @Param("reminderId")
            Long reminderId);

}
