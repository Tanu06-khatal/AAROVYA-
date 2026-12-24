package com.aarovya.notification.event;

import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

import com.aarovya.notification.enums.NotificationType;
import com.aarovya.notification.service.NotificationService;

@Component
public class BusinessNotificationListener {
    private static final Logger LOGGER = LoggerFactory.getLogger(BusinessNotificationListener.class);

    private final NotificationService notificationService;
    private final JdbcTemplate jdbc;
    private final TransactionTemplate deliveryTransaction;

    public BusinessNotificationListener(NotificationService notificationService,
            JdbcTemplate jdbc, PlatformTransactionManager transactionManager) {
        this.notificationService = notificationService;
        this.jdbc = jdbc;
        this.deliveryTransaction = new TransactionTemplate(transactionManager);
        this.deliveryTransaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    @TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
    public void persistNotification(BusinessNotificationEvent event) {
        jdbc.update("""
                INSERT INTO notification_outbox
                    (event_id, recipient_id, title, message, notification_type)
                VALUES (?, ?, ?, ?, ?)
                """, event.eventId(), event.recipientId(), event.title(), event.message(),
                event.notificationType().name());
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleNotification(BusinessNotificationEvent event) {
        deliver(event.eventId());
    }

    @Scheduled(fixedDelayString = "${aarovya.notification.outbox.retry-delay-ms:60000}",
            initialDelayString = "${aarovya.notification.outbox.initial-delay-ms:30000}")
    public void retryPendingNotifications() {
        List<UUID> pendingIds = jdbc.query("""
                SELECT event_id FROM notification_outbox
                WHERE retry_after <= CURRENT_TIMESTAMP
                ORDER BY retry_after, created_at, event_id
                LIMIT 100
                """, (result, row) -> result.getObject("event_id", UUID.class));
        pendingIds.forEach(this::deliver);
    }

    private void deliver(UUID eventId) {
        try {
            deliveryTransaction.executeWithoutResult(status -> {
                List<BusinessNotificationEvent> pending = jdbc.query("""
                        SELECT recipient_id, title, message, notification_type
                        FROM notification_outbox
                        WHERE event_id = ?
                          AND retry_after <= CURRENT_TIMESTAMP
                        FOR UPDATE SKIP LOCKED
                        """, (result, row) -> new BusinessNotificationEvent(
                                eventId, result.getLong("recipient_id"), result.getString("title"),
                                result.getString("message"),
                                NotificationType.valueOf(result.getString("notification_type"))),
                        eventId);
                if (pending.isEmpty()) {
                    return;
                }
                BusinessNotificationEvent event = pending.getFirst();
                notificationService.createNotification(event.recipientId(), event.title(),
                        event.message(), event.notificationType());
                jdbc.update("DELETE FROM notification_outbox WHERE event_id = ?", eventId);
            });
        } catch (RuntimeException failure) {
            // The row survives a rolled-back delivery. Defer it so other events can progress.
            LOGGER.warn("Business notification remains queued. ErrorType={}",
                    failure.getClass().getSimpleName());
            try {
                deliveryTransaction.executeWithoutResult(status -> jdbc.update("""
                        UPDATE notification_outbox
                        SET retry_after = CURRENT_TIMESTAMP + INTERVAL '60 seconds',
                            attempt_count = attempt_count + 1
                        WHERE event_id = ?
                        """, eventId));
            } catch (RuntimeException retryFailure) {
                LOGGER.warn("Unable to defer notification retry. ErrorType={}",
                        retryFailure.getClass().getSimpleName());
            }
        }
    }
}
