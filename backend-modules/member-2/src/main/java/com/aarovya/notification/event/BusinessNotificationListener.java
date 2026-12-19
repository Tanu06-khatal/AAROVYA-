
package com.aarovya.notification.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.stereotype.Component;

import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import com.aarovya.notification.service.NotificationService;


@Component
public class BusinessNotificationListener {


    // ==========================================
    // 1. LOGGER
    // ==========================================

    private static final Logger LOGGER =

            LoggerFactory.getLogger(
                    BusinessNotificationListener.class);


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final NotificationService
            notificationService;

    private final TransactionTemplate
            transactionTemplate;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public BusinessNotificationListener(

            NotificationService notificationService,

            PlatformTransactionManager
                    transactionManager) {


        this.notificationService =
                notificationService;


        this.transactionTemplate =
                new TransactionTemplate(
                        transactionManager);


        this.transactionTemplate
                .setPropagationBehavior(

                    TransactionDefinition
                            .PROPAGATION_REQUIRES_NEW
                );
    }


    // ==========================================
    // 4. PROCESS AFTER BUSINESS COMMIT
    // ==========================================

    @TransactionalEventListener(

            phase = TransactionPhase.AFTER_COMMIT,

            fallbackExecution = false
    )
    public void handleNotification(

            BusinessNotificationEvent event) {


        try {

            transactionTemplate
                    .executeWithoutResult(status -> {


                notificationService.createNotification(

                        event.recipientId(),

                        event.title(),

                        event.message(),

                        event.notificationType()
                );

            });


            LOGGER.debug(

                    "Business notification created. "
                    + "Type={}",

                    event.notificationType()
            );


        } catch (RuntimeException ex) {


            // Do not expose notification content,
            // medical details or recipient identifiers.

            LOGGER.error(

                    "Business notification creation "
                    + "failed after transaction commit. "
                    + "Type={}, ErrorType={}",

                    event.notificationType(),

                    ex.getClass().getSimpleName()
            );
        }
    }

}
