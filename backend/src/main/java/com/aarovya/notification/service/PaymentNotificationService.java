
package com.aarovya.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.stereotype.Service;

import com.aarovya.notification.event
        .BusinessNotificationPublisher;


@Service
public class PaymentNotificationService {


    // ==========================================
    // 1. LOGGER
    // ==========================================

    private static final Logger LOGGER =
            LoggerFactory.getLogger(
                    PaymentNotificationService.class);


    // ==========================================
    // 2. DEPENDENCY
    // ==========================================

    private final BusinessNotificationPublisher
            notificationPublisher;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public PaymentNotificationService(

            BusinessNotificationPublisher
                    notificationPublisher) {

        this.notificationPublisher =
                notificationPublisher;
    }


    // ==========================================
    // 4. PAYMENT SUCCESSFUL
    // ==========================================

    public void paymentSuccessful(Long payerId) {

        notifyPayer(payerId, true);
    }


    // ==========================================
    // 5. PAYMENT FAILED
    // ==========================================

    public void paymentFailed(Long payerId) {

        notifyPayer(payerId, false);
    }


    // ==========================================
    // 6. PUBLISH PAYMENT NOTIFICATION
    // ==========================================

    private void notifyPayer(

            Long payerId,

            boolean successful) {


        try {

            notificationPublisher.payment(

                    payerId,

                    successful
            );


        } catch (RuntimeException ex) {

            LOGGER.warn(

                    "Payment notification could "
                    + "not be queued. ErrorType={}",

                    ex.getClass().getSimpleName()
            );
        }
    }

}
