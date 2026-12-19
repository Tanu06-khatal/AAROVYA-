
package com.aarovya.notification.event;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.aarovya.notification.enums.NotificationType;

import com.aarovya.common.util.ValidationUtils;


@Component
public class BusinessNotificationPublisher {


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final ApplicationEventPublisher
            eventPublisher;


    // ==========================================
    // 2. CONSTRUCTOR
    // ==========================================

    public BusinessNotificationPublisher(

            ApplicationEventPublisher eventPublisher) {

        this.eventPublisher = eventPublisher;
    }


    // ==========================================
    // 3. PUBLISH NOTIFICATION EVENT
    // ==========================================

    public void publish(

            Long recipientId,

            String title,

            String message,

            NotificationType notificationType) {


        ValidationUtils.requirePositiveId(
                recipientId,
                "Notification recipient ID");


        String validTitle =
                ValidationUtils.normalizeRequiredText(

                        title,

                        200,

                        "Notification title"
                );


        String validMessage =
                ValidationUtils.normalizeRequiredText(

                        message,

                        2000,

                        "Notification message"
                );


        ValidationUtils.requireNonNull(

                notificationType,

                "Notification type"
        );


        // Notifications must originate from
        // an active business transaction.

        if (!TransactionSynchronizationManager
                .isActualTransactionActive()) {

            throw new IllegalStateException(
                    "Notification event requires "
                    + "an active transaction");
        }


        BusinessNotificationEvent event =
                new BusinessNotificationEvent(

                        recipientId,

                        validTitle,

                        validMessage,

                        notificationType
                );


        eventPublisher.publishEvent(event);
    }


    // ==========================================
    // 4. APPOINTMENT NOTIFICATION
    // ==========================================

    public void appointment(

            Long recipientId,

            String title,

            String message) {

        publish(

                recipientId,

                title,

                message,

                NotificationType.APPOINTMENT
        );
    }


    // ==========================================
    // 5. CONSULTATION NOTIFICATION
    // ==========================================

    public void consultation(

            Long recipientId,

            String title,

            String message) {

        publish(

                recipientId,

                title,

                message,

                NotificationType.CONSULTATION
        );
    }


    // ==========================================
    // 6. PRESCRIPTION NOTIFICATION
    // ==========================================

    public void prescription(Long recipientId) {

        publish(

                recipientId,

                "New Prescription",

                "A new prescription is available "
                + "in your healthcare account.",

                NotificationType.PRESCRIPTION
        );
    }


    // ==========================================
    // 7. LAB BOOKING NOTIFICATION
    // ==========================================

    public void labBooking(

            Long recipientId,

            String title,

            String message) {

        publish(

                recipientId,

                title,

                message,

                NotificationType.LAB_BOOKING
        );
    }


    // ==========================================
    // 8. LAB RESULT NOTIFICATION
    // ==========================================

    public void labResult(Long recipientId) {

        publish(

                recipientId,

                "Laboratory Result Available",

                "A laboratory result is available "
                + "in your healthcare account.",

                NotificationType.LAB_RESULT
        );
    }


    // ==========================================
    // 9. MEDICATION REMINDER
    // ==========================================

    public void medicationReminder(
            Long recipientId) {

        publish(

                recipientId,

                "Medication Reminder",

                "You have a scheduled medication "
                + "reminder. Please check your account.",

                NotificationType.MEDICATION_REMINDER
        );
    }


    // ==========================================
    // 10. PAYMENT NOTIFICATION
    // ==========================================

    public void payment(

            Long recipientId,

            boolean successful) {


        String title = successful

                ? "Test Payment Successful"

                : "Test Payment Failed";


        String message = successful

                ? "Your simulated payment was successful."

                : "Your simulated payment failed. "
                  + "Please check your payment details.";


        publish(

                recipientId,

                title,

                message,

                NotificationType.GENERAL
        );
    }

}
