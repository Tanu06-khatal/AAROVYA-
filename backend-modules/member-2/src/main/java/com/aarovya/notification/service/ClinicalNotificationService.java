
package com.aarovya.notification.service;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.notification.enums.NotificationType;
import com.aarovya.notification.event.BusinessNotificationPublisher;


@Service
public class ClinicalNotificationService {


    // ==========================================
    // 1. LOGGER
    // ==========================================

    private static final Logger LOGGER =
            LoggerFactory.getLogger(
                    ClinicalNotificationService.class);


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final IdentityGateway identityGateway;

    private final BusinessNotificationPublisher
            notificationPublisher;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public ClinicalNotificationService(

            IdentityGateway identityGateway,

            BusinessNotificationPublisher
                    notificationPublisher) {

        this.identityGateway = identityGateway;

        this.notificationPublisher =
                notificationPublisher;
    }


    // ==========================================
    // 4. CONSULTATION STARTED
    // ==========================================

    public void consultationStarted(Long patientId) {

        notifyPatient(

                patientId,

                "Consultation Started",

                "Your consultation has started. "
                + "Please check your healthcare account.",

                NotificationType.CONSULTATION
        );
    }


    // ==========================================
    // 5. CONSULTATION COMPLETED
    // ==========================================

    public void consultationCompleted(Long patientId) {

        notifyPatient(

                patientId,

                "Consultation Completed",

                "Your consultation has been completed. "
                + "Please check your consultation history.",

                NotificationType.CONSULTATION
        );
    }


    // ==========================================
    // 6. PRESCRIPTION ISSUED
    // ==========================================

    public void prescriptionIssued(Long patientId) {

        notifyPatient(

                patientId,

                "New Prescription",

                "A new prescription is available "
                + "in your healthcare account.",

                NotificationType.PRESCRIPTION
        );
    }


    // ==========================================
    // 7. RESOLVE AND NOTIFY PATIENT
    // ==========================================

    private void notifyPatient(

            Long patientId,

            String title,

            String message,

            NotificationType notificationType) {


        try {

            Optional<Long> patientUserId =
                    identityGateway
                        .findUserIdByPatientId(patientId);


            if (patientUserId.isEmpty()) {

                LOGGER.warn(

                    "Clinical notification recipient "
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

                    "Clinical notification could "
                    + "not be queued. Type={}, ErrorType={}",

                    notificationType,

                    ex.getClass().getSimpleName()
            );
        }
    }

}
