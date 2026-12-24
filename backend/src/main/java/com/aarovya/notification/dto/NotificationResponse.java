
package com.aarovya.notification.dto;

import java.time.OffsetDateTime;

import com.aarovya.notification.enums.NotificationType;

public class NotificationResponse {


    private Long notificationId;

    private Long userId;

    private String title;

    private String message;

    private NotificationType notificationType;

    private Boolean isRead;

    private OffsetDateTime createdAt;

    private OffsetDateTime readAt;


    // Default constructor

    public NotificationResponse() {

    }


    // Parameterized constructor

    public NotificationResponse(
            Long notificationId,
            Long userId,
            String title,
            String message,
            NotificationType notificationType,
            Boolean isRead,
            OffsetDateTime createdAt,
            OffsetDateTime readAt) {

        this.notificationId = notificationId;
        this.userId = userId;
        this.title = title;
        this.message = message;
        this.notificationType = notificationType;
        this.isRead = isRead;
        this.createdAt = createdAt;
        this.readAt = readAt;
    }


    // Getters and setters

    public Long getNotificationId() {
        return notificationId;
    }

    public void setNotificationId(
            Long notificationId) {

        this.notificationId = notificationId;
    }


    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }


    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }


    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }


    public NotificationType getNotificationType() {
        return notificationType;
    }

    public void setNotificationType(
            NotificationType notificationType) {

        this.notificationType = notificationType;
    }


    public Boolean getIsRead() {
        return isRead;
    }

    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }


    public OffsetDateTime getReadAt() {
        return readAt;
    }

    public void setReadAt(
            OffsetDateTime readAt) {

        this.readAt = readAt;
    }

}
