
package com.aarovya.notification.service;

import java.time.OffsetDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.notification.dto.NotificationResponse;
import com.aarovya.notification.dto.NotificationReadRequest;

import com.aarovya.notification.entity.Notification;
import com.aarovya.notification.enums.NotificationType;
import com.aarovya.notification.repository.NotificationRepository;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.PaginationUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.security.CurrentUserService;


@Service
@Transactional(readOnly = true)
public class NotificationService {


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final NotificationRepository
            notificationRepository;

    private final CurrentUserService
            currentUserService;

    private final IdentityGateway
            identityGateway;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public NotificationService(
            NotificationRepository notificationRepository,
            CurrentUserService currentUserService,
            IdentityGateway identityGateway) {

        this.notificationRepository =
                notificationRepository;

        this.currentUserService =
                currentUserService;

        this.identityGateway =
                identityGateway;
    }


    // ==========================================
    // 3. CREATE INTERNAL NOTIFICATION
    // ==========================================

    @Transactional
    public NotificationResponse createNotification(
            Long userId,
            String title,
            String message,
            NotificationType notificationType) {

        ValidationUtils.requirePositiveId(
                userId,
                "Recipient user ID");

        String validTitle =
                ValidationUtils.normalizeRequiredText(
                        title,
                        200,
                        "Notification title");

        String validMessage =
                ValidationUtils.normalizeRequiredText(
                        message,
                        2000,
                        "Notification message");

        NotificationType validType =
                ValidationUtils.requireNonNull(
                        notificationType,
                        "Notification type");


        // Verify notification recipient

        if (!identityGateway.userExists(userId)) {

            throw new ResourceNotFoundException(
                    "Notification recipient not found");
        }

        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Notification recipient is inactive");
        }


        // Create notification entity

        Notification notification =
                new Notification();

        notification.setUserId(
                userId);

        notification.setTitle(
                validTitle);

        notification.setMessage(
                validMessage);

        notification.setNotificationType(
                validType);

        notification.setIsRead(
                false);

        notification.setCreatedAt(
                DateTimeUtils.nowUtc());

        notification.setReadAt(
                null);


        // Save notification

        Notification savedNotification =
                notificationRepository.saveAndFlush(
                        notification);

        return toResponse(
                savedNotification);
    }


    // ==========================================
    // 4. GET CURRENT USER NOTIFICATIONS
    // ==========================================

    public PageResponse<NotificationResponse>
            getNotifications(
                    NotificationType notificationType,
                    Boolean isRead,
                    int page,
                    int size) {

        Long userId =
                requireActiveCurrentUser();

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size);

        Page<Notification> notifications;


        // Filter by notification type and read status

        if (notificationType != null
                && isRead != null) {

            notifications =
                notificationRepository
                    .findByUserIdAndNotificationTypeAndIsReadOrderByCreatedAtDescNotificationIdDesc(
                            userId,
                            notificationType,
                            isRead,
                            pageable);
        }


        // Filter by notification type

        else if (notificationType != null) {

            notifications =
                notificationRepository
                    .findByUserIdAndNotificationTypeOrderByCreatedAtDescNotificationIdDesc(
                            userId,
                            notificationType,
                            pageable);
        }


        // Filter by read status

        else if (isRead != null) {

            notifications =
                notificationRepository
                    .findByUserIdAndIsReadOrderByCreatedAtDescNotificationIdDesc(
                            userId,
                            isRead,
                            pageable);
        }


        // Retrieve all notifications

        else {

            notifications =
                notificationRepository
                    .findByUserIdOrderByCreatedAtDescNotificationIdDesc(
                            userId,
                            pageable);
        }


        // Convert entities into DTOs

        Page<NotificationResponse> responsePage =
                notifications.map(
                        this::toResponse);

        return PageResponse.from(
                responsePage);
    }


    // ==========================================
    // 5. MARK NOTIFICATION AS READ
    // ==========================================

    @Transactional
    public NotificationResponse markAsRead(
            Long notificationId,
            NotificationReadRequest request) {

        Long userId =
                requireActiveCurrentUser();

        ValidationUtils.requirePositiveId(
                notificationId,
                "Notification ID");

        ValidationUtils.requireNonNull(
                request,
                "Notification read request");

        if (!Boolean.TRUE.equals(
                request.getIsRead())) {

            throw new BadRequestException(
                    "Notification can only be marked as read");
        }


        // Lock notification belonging to current user

        Notification notification =
                notificationRepository
                    .findByIdAndUserIdForUpdate(
                            notificationId,
                            userId)

                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Notification not found"));


        // Idempotent operation:
        // preserve original read timestamp

        if (Boolean.TRUE.equals(
                notification.getIsRead())) {

            return toResponse(
                    notification);
        }


        // Update notification

        notification.setIsRead(
                true);

        OffsetDateTime readAt =
                DateTimeUtils.nowUtc();

        notification.setReadAt(
                readAt);


        // Save updated notification

        Notification savedNotification =
                notificationRepository.saveAndFlush(
                        notification);

        return toResponse(
                savedNotification);
    }


    // ==========================================
    // 6. GET UNREAD NOTIFICATION COUNT
    // ==========================================

    public long getUnreadCount() {

        Long userId =
                requireActiveCurrentUser();

        return notificationRepository
                .countByUserIdAndIsRead(
                        userId,
                        false);
    }


    // ==========================================
    // 7. CREATE APPOINTMENT NOTIFICATION
    // ==========================================

    @Transactional
    public NotificationResponse
            createAppointmentNotification(
                    Long userId,
                    String title,
                    String message) {

        return createNotification(
                userId,
                title,
                message,
                NotificationType.APPOINTMENT);
    }


    // ==========================================
    // 8. CREATE CONSULTATION NOTIFICATION
    // ==========================================

    @Transactional
    public NotificationResponse
            createConsultationNotification(
                    Long userId,
                    String title,
                    String message) {

        return createNotification(
                userId,
                title,
                message,
                NotificationType.CONSULTATION);
    }


    // ==========================================
    // 9. CREATE PRESCRIPTION NOTIFICATION
    // ==========================================

    @Transactional
    public NotificationResponse
            createPrescriptionNotification(
                    Long userId) {

        return createNotification(
                userId,
                "Prescription update",
                "A new prescription is available. "
                + "Sign in to view the details.",
                NotificationType.PRESCRIPTION);
    }


    // ==========================================
    // 10. CREATE LAB BOOKING NOTIFICATION
    // ==========================================

    @Transactional
    public NotificationResponse
            createLabBookingNotification(
                    Long userId,
                    String title,
                    String message) {

        return createNotification(
                userId,
                title,
                message,
                NotificationType.LAB_BOOKING);
    }


    // ==========================================
    // 11. CREATE LAB RESULT NOTIFICATION
    // ==========================================

    @Transactional
    public NotificationResponse
            createLabResultNotification(
                    Long userId) {

        return createNotification(
                userId,
                "Laboratory result available",
                "A laboratory result is available. "
                + "Sign in to view the details.",
                NotificationType.LAB_RESULT);
    }


    // ==========================================
    // 12. CREATE MEDICATION REMINDER
    // ==========================================

    @Transactional
    public NotificationResponse
            createMedicationReminder(
                    Long userId) {

        return createNotification(
                userId,
                "Medication reminder",
                "You have a scheduled medication reminder. "
                + "Open your medication schedule.",
                NotificationType.MEDICATION_REMINDER);
    }


    // ==========================================
    // 13. VERIFY ACTIVE CURRENT USER
    // ==========================================

    private Long requireActiveCurrentUser() {

        Long userId =
                currentUserService.getCurrentUserId();

        if (!identityGateway.isUserActive(
                userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }

        return userId;
    }


    // ==========================================
    // 14. ENTITY TO RESPONSE DTO
    // ==========================================

    private NotificationResponse toResponse(
            Notification notification) {

        return new NotificationResponse(

                notification.getNotificationId(),

                notification.getUserId(),

                notification.getTitle(),

                notification.getMessage(),

                notification.getNotificationType(),

                notification.getIsRead(),

                notification.getCreatedAt(),

                notification.getReadAt());
    }

}
