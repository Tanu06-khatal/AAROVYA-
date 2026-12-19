
package com.aarovya.medication.scheduler;

import java.time.OffsetDateTime;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.autoconfigure.condition
        .ConditionalOnProperty;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.aarovya.common.util.DateTimeUtils;

import com.aarovya.medication.service
        .MedicationReminderService;

import com.aarovya.medication.service
        .MedicationReminderDeliveryService;

import com.aarovya.medication.service
        .MedicationReminderDeliveryService.DeliveryResult;


@Component
@ConditionalOnProperty(
        prefix = "aarovya.medication.scheduler",
        name = "enabled",
        havingValue = "true",
        matchIfMissing = false
)
public class MedicationReminderScheduler {


    // ==========================================
    // 1. LOGGER
    // ==========================================

    private static final Logger logger =
            LoggerFactory.getLogger(
                    MedicationReminderScheduler.class);


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final MedicationReminderService
            reminderService;

    private final MedicationReminderDeliveryService
            deliveryService;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public MedicationReminderScheduler(
            MedicationReminderService reminderService,
            MedicationReminderDeliveryService deliveryService) {

        this.reminderService = reminderService;

        this.deliveryService = deliveryService;
    }


    // ==========================================
    // 4. AUTOMATIC REMINDER GENERATION
    // ==========================================

    @Scheduled(
        fixedDelayString =
            "${aarovya.medication.scheduler.generation-delay-ms:900000}",

        initialDelayString =
            "${aarovya.medication.scheduler.initial-delay-ms:30000}"
    )
    public void generateUpcomingReminders() {

        logger.info(
                "Medication reminder generation started");

        long lastScheduleId = 0L;

        long processedSchedules = 0L;

        long generatedReminders = 0L;

        long failedSchedules = 0L;

        try {

            while (true) {

                List<Long> scheduleIds =
                        reminderService
                            .findCandidateScheduleIds(
                                    lastScheduleId);

                if (scheduleIds.isEmpty()) {

                    break;
                }

                for (Long scheduleId : scheduleIds) {

                    try {

                        generatedReminders +=
                                reminderService
                                    .generateReminders(
                                            scheduleId);

                        processedSchedules++;

                    } catch (RuntimeException exception) {

                        failedSchedules++;

                        logger.error(
                            "Reminder generation failed for schedule ID {}. Error type: {}",

                            scheduleId,

                            exception.getClass()
                                     .getSimpleName()
                        );
                    }

                    lastScheduleId = scheduleId;
                }
            }

        } catch (RuntimeException exception) {

            logger.error(
                "Reminder generation interrupted. Error type: {}",

                exception.getClass()
                         .getSimpleName()
            );

        } finally {

            logger.info(
                "Medication reminder generation finished. Processed schedules: {}, Generated reminders: {}, Failed schedules: {}",

                processedSchedules,

                generatedReminders,

                failedSchedules
            );
        }
    }


    // ==========================================
    // 5. AUTOMATIC REMINDER DELIVERY
    // ==========================================

    @Scheduled(
        fixedDelayString =
            "${aarovya.medication.scheduler.delivery-delay-ms:60000}",

        initialDelayString =
            "${aarovya.medication.scheduler.delivery-initial-delay-ms:45000}"
    )
    public void deliverDueReminders() {


        OffsetDateTime cutoff =
                DateTimeUtils.nowUtc();

        long lastReminderId = 0L;

        long sent = 0L;

        long suppressed = 0L;

        long skipped = 0L;

        long failed = 0L;


        logger.info(
                "Medication reminder delivery started");


        try {

            while (true) {

                List<Long> reminderIds =
                        deliveryService
                            .findDueReminderIds(
                                    lastReminderId,
                                    cutoff);

                if (reminderIds.isEmpty()) {

                    break;
                }


                for (Long reminderId : reminderIds) {

                    try {

                        DeliveryResult result =
                                deliveryService
                                    .deliverReminder(
                                            reminderId);

                        switch (result) {

                            case SENT -> sent++;

                            case SUPPRESSED -> suppressed++;

                            case SKIPPED -> skipped++;
                        }

                    } catch (RuntimeException exception) {

                        failed++;

                        logger.error(
                            "Reminder delivery failed for reminder ID {}. Error type: {}",

                            reminderId,

                            exception.getClass()
                                     .getSimpleName()
                        );
                    }


                    // Advance cursor even after failure.
                    // Pending failures retry on the next run.

                    lastReminderId = reminderId;
                }
            }

        } catch (RuntimeException exception) {

            logger.error(
                "Reminder delivery interrupted. Error type: {}",

                exception.getClass()
                         .getSimpleName()
            );

        } finally {

            logger.info(
                "Medication reminder delivery finished. Sent: {}, Suppressed: {}, Skipped: {}, Retry pending: {}",

                sent,

                suppressed,

                skipped,

                failed
            );
        }
    }

}
