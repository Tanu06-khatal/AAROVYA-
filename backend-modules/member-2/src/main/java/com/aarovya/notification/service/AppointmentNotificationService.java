
package com.aarovya.notification.service;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.stereotype.Service;

import com.aarovya.appointment.entity.Appointment;

import com.aarovya.integration.IdentityGateway;

import com.aarovya.notification.event
        .BusinessNotificationPublisher;


@Service
public class AppointmentNotificationService {


    // ==========================================
    // 1. LOGGER
    // ==========================================

    private static final Logger LOGGER =
            LoggerFactory.getLogger(
                    AppointmentNotificationService.class);


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final IdentityGateway identityGateway;

    private final BusinessNotificationPublisher
            notificationPublisher;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public AppointmentNotificationService(

            IdentityGateway identityGateway,

            BusinessNotificationPublisher
                    notificationPublisher) {

        this.identityGateway = identityGateway;

        this.notificationPublisher =
                notificationPublisher;
    }


    // ==========================================
    // 4. APPOINTMENT BOOKED
    // ==========================================

    public void appointmentBooked(
            Appointment appointment) {


        notifyPatient(

                appointment,

                "Appointment Booked",

                "Your appointment request has "
                + "been created successfully. "
                + "Please check your account "
                + "for the current status."
        );


        notifyDoctor(

                appointment,

                "New Appointment Request",

                "You have received a new "
                + "appointment request. "
                + "Please check your dashboard."
        );
    }


    // ==========================================
    // 5. APPOINTMENT CONFIRMED
    // ==========================================

    public void appointmentConfirmed(
            Appointment appointment) {


        notifyPatient(

                appointment,

                "Appointment Confirmed",

                "Your appointment has been "
                + "confirmed. Please check "
                + "your appointment details."
        );
    }


    // ==========================================
    // 6. APPOINTMENT CANCELLED
    // ==========================================

    public void appointmentCancelled(
            Appointment appointment) {


        notifyPatient(

                appointment,

                "Appointment Cancelled",

                "Your appointment has been "
                + "cancelled. Please check "
                + "your appointment history."
        );


        notifyDoctor(

                appointment,

                "Appointment Cancelled",

                "An appointment has been "
                + "cancelled. Please check "
                + "your appointment dashboard."
        );
    }


    // ==========================================
    // 7. APPOINTMENT RESCHEDULED
    // ==========================================

    public void appointmentRescheduled(
            Appointment appointment) {


        notifyPatient(

                appointment,

                "Appointment Rescheduled",

                "Your appointment has been "
                + "rescheduled. Please check "
                + "the updated appointment details."
        );


        notifyDoctor(

                appointment,

                "Appointment Rescheduled",

                "An appointment has been "
                + "rescheduled. Please check "
                + "your updated dashboard."
        );
    }


    // ==========================================
    // 8. NOTIFY PATIENT
    // ==========================================

    private void notifyPatient(

            Appointment appointment,

            String title,

            String message) {


        try {

            Optional<Long> patientUserId =
                    identityGateway
                        .findUserIdByPatientId(

                            appointment.getPatientId()
                        );


            if (patientUserId.isEmpty()) {

                LOGGER.warn(
                    "Patient notification recipient "
                    + "could not be resolved");

                return;
            }


            notificationPublisher.appointment(

                    patientUserId.get(),

                    title,

                    message
            );


        } catch (RuntimeException ex) {

            LOGGER.warn(

                    "Patient notification could "
                    + "not be queued. ErrorType={}",

                    ex.getClass().getSimpleName()
            );
        }
    }


    // ==========================================
    // 9. NOTIFY ASSIGNED DOCTOR
    // ==========================================

    private void notifyDoctor(

            Appointment appointment,

            String title,

            String message) {


        try {

            Long doctorUserId =
                    appointment.getAvailability()

                        .getDoctor()

                        .getUserId();


            notificationPublisher.appointment(

                    doctorUserId,

                    title,

                    message
            );


        } catch (RuntimeException ex) {

            LOGGER.warn(

                    "Doctor notification could "
                    + "not be queued. ErrorType={}",

                    ex.getClass().getSimpleName()
            );
        }
    }

}
