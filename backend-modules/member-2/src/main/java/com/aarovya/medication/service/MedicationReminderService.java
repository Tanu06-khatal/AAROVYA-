
package com.aarovya.medication.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.medication.entity.Medication;
import com.aarovya.medication.entity.MedicationSchedule;
import com.aarovya.medication.entity.MedicationReminder;

import com.aarovya.medication.enums.MedicationStatus;
import com.aarovya.medication.enums.ScheduleStatus;
import com.aarovya.medication.enums.ReminderStatus;

import com.aarovya.medication.repository
        .MedicationScheduleRepository;

import com.aarovya.medication.repository
        .MedicationReminderRepository;

import com.aarovya.common.util.DateTimeUtils;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
public class MedicationReminderService {


    // ==========================================
    // 1. CONFIGURATION CONSTANTS
    // ==========================================

    private static final int GENERATION_DAYS = 7;

    private static final int BATCH_SIZE = 100;


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final MedicationScheduleRepository
            scheduleRepository;

    private final MedicationReminderRepository
            reminderRepository;

    private final EntityManager entityManager;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public MedicationReminderService(

            MedicationScheduleRepository
                    scheduleRepository,

            MedicationReminderRepository
                    reminderRepository,

            EntityManager entityManager) {

        this.scheduleRepository =
                scheduleRepository;

        this.reminderRepository =
                reminderRepository;

        this.entityManager = entityManager;
    }


    // ==========================================
    // 4. FIND CANDIDATE SCHEDULES
    // ==========================================

    @Transactional(readOnly = true)
    public List<Long> findCandidateScheduleIds(
            Long afterId) {

        OffsetDateTime now =
                DateTimeUtils.nowUtc();

        LocalDate utcDate =
                now.toLocalDate();


        // Include timezone boundary differences

        LocalDate windowStart =
                utcDate.minusDays(1);

        LocalDate windowEnd =
                utcDate.plusDays(GENERATION_DAYS);


        return scheduleRepository
                .findReminderCandidateScheduleIds(

                        afterId == null ? 0L : afterId,

                        ScheduleStatus.ACTIVE,

                        MedicationStatus.ACTIVE,

                        windowStart,

                        windowEnd,

                        PageRequest.of(0, BATCH_SIZE)
                );
    }


    // ==========================================
    // 5. GENERATE REMINDERS FOR ONE SCHEDULE
    // ==========================================

    @Transactional
    public int generateReminders(Long scheduleId) {


        if (scheduleId == null || scheduleId <= 0) {

            throw new IllegalArgumentException(
                    "Invalid medication schedule ID");
        }


        // Resolve medication before locking

        Long medicationId =
                scheduleRepository
                    .findMedicationIdByScheduleId(
                            scheduleId)
                    .orElse(null);


        if (medicationId == null) {

            return 0;
        }


        // Lock medication first

        Medication medication =
                entityManager.find(

                        Medication.class,

                        medicationId,

                        LockModeType.PESSIMISTIC_WRITE
                );


        if (medication == null) {

            return 0;
        }


        entityManager.refresh(

                medication,

                LockModeType.PESSIMISTIC_WRITE
        );


        // Lock schedule second

        MedicationSchedule schedule =
                scheduleRepository
                    .findByIdForUpdate(scheduleId)
                    .orElse(null);


        if (schedule == null) {

            return 0;
        }


        entityManager.refresh(

                schedule,

                LockModeType.PESSIMISTIC_WRITE
        );


        if (!medicationId.equals(
                schedule.getMedication()
                        .getMedicationId())) {

            return 0;
        }


        // Validate medication and schedule

        if (!isEligible(medication, schedule)) {

            return 0;
        }


        OffsetDateTime now =
                DateTimeUtils.nowUtc();

        ZoneId zoneId =
                ZoneId.of(schedule.getTimezone());


        LocalDate today =
                now.atZoneSameInstant(zoneId)
                   .toLocalDate();


        int generatedCount = 0;


        // Generate seven local calendar days

        for (int day = 0;
                day < GENERATION_DAYS;
                day++) {


            LocalDate occurrenceDate =
                    today.plusDays(day);


            // Validate effective date range

            if (!isEffectiveOn(

                    medication,

                    schedule,

                    occurrenceDate)) {

                continue;
            }


            // Convert local scheduled time to UTC

            OffsetDateTime reminderTime =
                    calculateReminderTime(

                            schedule,

                            occurrenceDate,

                            zoneId
                    );


            // Skip obsolete occurrences

            if (reminderTime.isBefore(now)) {

                continue;
            }


            // Prevent duplicate reminders

            boolean alreadyExists =
                    reminderRepository
                        .existsBySchedule_ScheduleIdAndReminderTime(

                                scheduleId,

                                reminderTime
                        );


            if (alreadyExists) {

                continue;
            }


            // Create new pending reminder

            MedicationReminder reminder =
                    new MedicationReminder(

                            schedule,

                            reminderTime
                    );


            reminder.setStatus(
                    ReminderStatus.PENDING);

            reminder.setSentAt(null);


            reminderRepository.saveAndFlush(
                    reminder);


            generatedCount++;
        }


        return generatedCount;
    }


    // ==========================================
    // 6. VALIDATE ELIGIBILITY
    // ==========================================

    private boolean isEligible(

            Medication medication,

            MedicationSchedule schedule) {


        if (medication.getStatus()
                != MedicationStatus.ACTIVE) {

            return false;
        }


        if (schedule.getStatus()
                != ScheduleStatus.ACTIVE) {

            return false;
        }


        return "DAILY".equals(
                schedule.getFrequency());
    }


    // ==========================================
    // 7. VALIDATE EFFECTIVE DATE RANGE
    // ==========================================

    private boolean isEffectiveOn(

            Medication medication,

            MedicationSchedule schedule,

            LocalDate date) {


        // Medication start date

        if (date.isBefore(
                medication.getStartDate())) {

            return false;
        }


        // Medication end date

        if (medication.getEndDate() != null

                && date.isAfter(
                        medication.getEndDate())) {

            return false;
        }


        // Schedule effective start date

        if (date.isBefore(
                schedule.getEffectiveFrom())) {

            return false;
        }


        // Schedule effective end date

        if (schedule.getEffectiveUntil() != null

                && date.isAfter(
                        schedule.getEffectiveUntil())) {

            return false;
        }


        return true;
    }


    // ==========================================
    // 8. TIMEZONE CONVERSION
    // ==========================================

    private OffsetDateTime calculateReminderTime(

            MedicationSchedule schedule,

            LocalDate occurrenceDate,

            ZoneId zoneId) {


        LocalDateTime localDateTime =
                LocalDateTime.of(

                        occurrenceDate,

                        schedule.getDoseTime()
                );


        return localDateTime

                .atZone(zoneId)

                .withEarlierOffsetAtOverlap()

                .withZoneSameInstant(
                        ZoneOffset.UTC)

                .toOffsetDateTime();
    }

}
