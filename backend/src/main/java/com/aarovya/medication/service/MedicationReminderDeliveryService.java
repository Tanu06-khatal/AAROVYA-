
package com.aarovya.medication.service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.common.util.DateTimeUtils;

import com.aarovya.medication.entity.Medication;
import com.aarovya.medication.entity.MedicationSchedule;
import com.aarovya.medication.entity.MedicationReminder;

import com.aarovya.medication.enums.MedicationStatus;
import com.aarovya.medication.enums.ScheduleStatus;
import com.aarovya.medication.enums.ReminderStatus;

import com.aarovya.medication.repository.DoseReportRepository;
import com.aarovya.medication.repository.MedicationReminderRepository;

import com.aarovya.notification.service.NotificationService;
import com.aarovya.integration.IdentityGateway;
import com.aarovya.clinical.exception.ServiceUnavailableException;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
public class MedicationReminderDeliveryService {


    private static final int BATCH_SIZE = 100;

    private static final int MAX_DELAY_MINUTES = 60;


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final MedicationReminderRepository
            reminderRepository;

    private final DoseReportRepository
            doseReportRepository;

    private final NotificationService
            notificationService;

    private final IdentityGateway
            identityGateway;

    private final EntityManager
            entityManager;


    // ==========================================
    // 2. CONSTRUCTOR
    // ==========================================

    public MedicationReminderDeliveryService(
            MedicationReminderRepository reminderRepository,
            DoseReportRepository doseReportRepository,
            NotificationService notificationService,
            IdentityGateway identityGateway,
            EntityManager entityManager) {

        this.reminderRepository = reminderRepository;
        this.doseReportRepository = doseReportRepository;
        this.notificationService = notificationService;
        this.identityGateway = identityGateway;
        this.entityManager = entityManager;
    }


    // ==========================================
    // 3. FIND DUE REMINDERS
    // ==========================================

    @Transactional(readOnly = true)
    public List<Long> findDueReminderIds(
            long afterId,
            OffsetDateTime cutoff) {

        return entityManager.createQuery(
                """
                SELECT r.reminderId
                FROM MedicationReminder r
                WHERE r.status = :status
                AND r.reminderTime <= :cutoff
                AND r.reminderId > :afterId
                ORDER BY r.reminderId ASC
                """,
                Long.class)

                .setParameter(
                        "status",
                        ReminderStatus.PENDING)

                .setParameter(
                        "cutoff",
                        cutoff)

                .setParameter(
                        "afterId",
                        afterId)

                .setMaxResults(BATCH_SIZE)

                .getResultList();
    }


    // ==========================================
    // 4. PROCESS INDIVIDUAL REMINDER
    // ==========================================

    @Transactional
    public DeliveryResult deliverReminder(
            Long reminderId) {

        if (reminderId == null || reminderId <= 0) {

            throw new IllegalArgumentException(
                    "Invalid reminder ID");
        }


        // Resolve parent IDs before locking

        List<Object[]> references =
                entityManager.createQuery(
                        """
                        SELECT r.schedule.medication.medicationId,
                               r.schedule.scheduleId
                        FROM MedicationReminder r
                        WHERE r.reminderId = :id
                        """,
                        Object[].class)

                        .setParameter("id", reminderId)
                        .getResultList();

        if (references.isEmpty()) {

            return DeliveryResult.SKIPPED;
        }

        Long medicationId =
                (Long) references.get(0)[0];

        Long scheduleId =
                (Long) references.get(0)[1];


        // Lock medication first

        Medication medication =
                entityManager.find(
                        Medication.class,
                        medicationId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (medication == null) {

            return DeliveryResult.SKIPPED;
        }

        entityManager.refresh(
                medication,
                LockModeType.PESSIMISTIC_WRITE);


        // Lock schedule second

        MedicationSchedule schedule =
                entityManager.find(
                        MedicationSchedule.class,
                        scheduleId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (schedule == null) {

            return DeliveryResult.SKIPPED;
        }

        entityManager.refresh(
                schedule,
                LockModeType.PESSIMISTIC_WRITE);


        // Lock reminder third

        MedicationReminder reminder =
                reminderRepository
                    .findByIdForUpdate(reminderId)
                    .orElse(null);

        if (reminder == null) {

            return DeliveryResult.SKIPPED;
        }

        entityManager.refresh(
                reminder,
                LockModeType.PESSIMISTIC_WRITE);


        // Verify associations

        if (!medicationId.equals(
                schedule.getMedication()
                        .getMedicationId())

                || !scheduleId.equals(
                    reminder.getSchedule()
                            .getScheduleId())) {

            throw new IllegalStateException(
                    "Reminder association changed");
        }


        // Prevent duplicate delivery

        if (reminder.getStatus()
                != ReminderStatus.PENDING) {

            return DeliveryResult.SKIPPED;
        }


        OffsetDateTime now =
                DateTimeUtils.nowUtc();


        // Verify reminder is due

        if (reminder.getReminderTime()
                .isAfter(now)) {

            return DeliveryResult.SKIPPED;
        }


        // Validate reminder eligibility

        if (!isEligible(
                medication,
                schedule,
                reminder,
                now)) {

            return markFailed(reminder);
        }


        // Prevent notification for reported doses

        boolean doseReported =
                doseReportRepository
                    .existsBySchedule_ScheduleIdAndScheduledAt(
                            scheduleId,
                            reminder.getReminderTime());

        if (doseReported) {

            return markFailed(reminder);
        }


        // Resolve patient identity

        Long patientId =
                medication.getPatientId();

        if (!identityGateway.patientExists(patientId)) {

            return markFailed(reminder);
        }

        Long userId =
                identityGateway
                    .findUserIdByPatientId(patientId)
                    .orElseThrow(() ->
                        new ServiceUnavailableException(
                            "Patient user mapping unavailable"));


        // Verify recipient

        if (!identityGateway.userExists(userId)
                || !identityGateway.isUserActive(userId)) {

            return markFailed(reminder);
        }


        // Create in-app notification.
        // Joins the current database transaction.

        notificationService
                .createMedicationReminder(userId);


        // Mark reminder as SENT only after
        // successful notification persistence.

        reminder.setStatus(
                ReminderStatus.SENT);

        reminder.setSentAt(
                DateTimeUtils.nowUtc());

        reminderRepository.saveAndFlush(
                reminder);

        return DeliveryResult.SENT;
    }


    // ==========================================
    // 5. VALIDATE REMINDER ELIGIBILITY
    // ==========================================

    private boolean isEligible(
            Medication medication,
            MedicationSchedule schedule,
            MedicationReminder reminder,
            OffsetDateTime now) {


        if (medication.getStatus()
                != MedicationStatus.ACTIVE) {

            return false;
        }

        if (schedule.getStatus()
                != ScheduleStatus.ACTIVE) {

            return false;
        }

        if (!"DAILY".equals(
                schedule.getFrequency())) {

            return false;
        }


        // Suppress excessively delayed reminders

        if (reminder.getReminderTime()
                .isBefore(
                    now.minusMinutes(MAX_DELAY_MINUTES))) {

            return false;
        }


        ZoneId zone =
                ZoneId.of(
                        schedule.getTimezone());

        LocalDate occurrenceDate =
                reminder.getReminderTime()
                    .atZoneSameInstant(zone)
                    .toLocalDate();


        // Medication date validation

        if (occurrenceDate.isBefore(
                medication.getStartDate())) {

            return false;
        }

        if (medication.getEndDate() != null

                && occurrenceDate.isAfter(
                    medication.getEndDate())) {

            return false;
        }


        // Schedule date validation

        if (occurrenceDate.isBefore(
                schedule.getEffectiveFrom())) {

            return false;
        }

        if (schedule.getEffectiveUntil() != null

                && occurrenceDate.isAfter(
                    schedule.getEffectiveUntil())) {

            return false;
        }


        // Validate exact scheduled occurrence.
        // PostgreSQL timestamps use microsecond precision.

        OffsetDateTime expectedTime =
                occurrenceDate
                    .atTime(schedule.getDoseTime())
                    .atZone(zone)
                    .withEarlierOffsetAtOverlap()
                    .toOffsetDateTime();

        return expectedTime.toInstant()
                    .truncatedTo(ChronoUnit.MICROS)
                    .equals(
                        reminder.getReminderTime()
                            .toInstant()
                            .truncatedTo(ChronoUnit.MICROS));
    }


    // ==========================================
    // 6. SUPPRESS INELIGIBLE REMINDER
    // ==========================================

    private DeliveryResult markFailed(
            MedicationReminder reminder) {

        reminder.setStatus(
                ReminderStatus.FAILED);

        reminder.setSentAt(null);

        reminderRepository.saveAndFlush(
                reminder);

        return DeliveryResult.SUPPRESSED;
    }


    // ==========================================
    // 7. DELIVERY RESULT
    // ==========================================

    public enum DeliveryResult {

        SENT,

        SUPPRESSED,

        SKIPPED
    }

}
