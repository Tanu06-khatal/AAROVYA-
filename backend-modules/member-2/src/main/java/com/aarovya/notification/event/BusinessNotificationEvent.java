
package com.aarovya.notification.event;

import com.aarovya.notification.enums.NotificationType;


public record BusinessNotificationEvent(

        Long recipientId,

        String title,

        String message,

        NotificationType notificationType

) {
}
