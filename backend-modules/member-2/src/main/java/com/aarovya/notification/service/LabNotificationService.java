
package com.aarovya.notification.service;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.notification.enums.NotificationType;
import com.aarovya.notification.event.BusinessNotificationPublisher;


@Service
public class LabNotificationService {


    // ==========================================
    // 1. LOGGER
    // ==========================================

    private static final Logger LOGGER =
            LoggerFactory.getLogger(
                    LabNotificationService.class);


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final IdentityGateway identityGateway;

    private final BusinessNotificationPublisher
            notificationPublisher;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public LabNotificationService(

            IdentityGateway identityGateway,

            BusinessNotificationPublisher
                    notificationPublisher) {

        this.identityGateway = identityGateway;

        this.notificationPublisher =
                notificationPublisher;
    }


    // ==========================================
    // 4. LAB BOOKING CREATED
    // ==========================================

    public void labBookingCreated(Long patientId) {

        notifyPatient(

                patientId,

                "Lab Booking Confirmed",

                "Your laboratory booking has been "
                + "created successfully. Please check "
                + "your booking details.",

                NotificationType.LAB_BOOKING
        );
    }


    // ==========================================
    // 5. LAB BOOKING CANCELLED
    // ==========================================

    public void labBookingCancelled(Long patientId) {

        notifyPatient(

                patientId,

                "Lab Booking Cancelled",

                "Your laboratory booking has been "
                + "cancelled. Please check your "
                + "booking history.",

                NotificationType.LAB_BOOKING
        );
    }


    // ==========================================
    // 6. SPECIMEN COLLECTED
    // ==========================================

    public void specimenCollected(Long patientId) {

        notifyPatient(

                patientId,

                "Sample Collected",

                "Your laboratory sample has been "
                + "collected successfully.",

                NotificationType.LAB_BOOKING
        );
    }


    // ==========================================
    // 7. LAB RESULT PUBLISHED
    // ==========================================

    public void labResultPublished(Long patientId) {

        notifyPatient(

                patientId,

                "Lab Result Available",

                "A laboratory result is available "
                + "in your healthcare account. "
                + "Please sign in to view it.",

                NotificationType.LAB_RESULT
        );
    }


    // ==========================================
    // 8. RESOLVE AND NOTIFY PATIENT
    // ==========================================

    private void notifyPatient(

            Long patientId,

            String title,

            String message,

            NotificationType notificationType) {


        try {

            Optional<Long> patientUserId =
                    identityGateway
                        .findUserIdByPatientId(
                                patientId);


            if (patientUserId.isEmpty()) {

                LOGGER.warn(

                    "Laboratory notification recipient "
                    + "could not be resolved. Type={}",

                    notificationType
                );

                return;
            }


            notificationPublisher.publish(

                    patientUserId.get(),

                    title,

                    message,

                    notificationType
            );


        } catch (RuntimeException ex) {

            LOGGER.warn(

                    "Laboratory notification could "
                    + "not be queued. Type={}, ErrorType={}",

                    notificationType,

                    ex.getClass().getSimpleName()
            );
        }
    }

}
