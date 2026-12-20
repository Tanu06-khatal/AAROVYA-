
package com.aarovya.notification.event;

import java.util.UUID;

import com.aarovya.notification.enums.NotificationType;


public record BusinessNotificationEvent(

        UUID eventId,
        Long recipientId,

        String title,

        String message,

        NotificationType notificationType

) {
    public BusinessNotificationEvent(Long recipientId, String title, String message,
            NotificationType notificationType) {
        this(UUID.randomUUID(), recipientId, title, message, notificationType);
    }
}
