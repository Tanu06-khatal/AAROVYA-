
package com.aarovya.notification.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.notification.entity.Notification;
import com.aarovya.notification.enums.NotificationType;

import jakarta.persistence.LockModeType;


@Repository
public interface NotificationRepository
        extends JpaRepository<Notification, Long> {


    // ==========================================
    // 1. GET ALL USER NOTIFICATIONS
    // ==========================================

    Page<Notification>
        findByUserIdOrderByCreatedAtDescNotificationIdDesc(
            Long userId,
            Pageable pageable
        );


    // ==========================================
    // 2. FILTER BY READ STATUS
    // ==========================================

    Page<Notification>
        findByUserIdAndIsReadOrderByCreatedAtDescNotificationIdDesc(
            Long userId,
            Boolean isRead,
            Pageable pageable
        );


    // ==========================================
    // 3. FILTER BY NOTIFICATION TYPE
    // ==========================================

    Page<Notification>
        findByUserIdAndNotificationTypeOrderByCreatedAtDescNotificationIdDesc(
            Long userId,
            NotificationType notificationType,
            Pageable pageable
        );


    // ==========================================
    // 4. FILTER BY TYPE AND READ STATUS
    // ==========================================

    Page<Notification>
        findByUserIdAndNotificationTypeAndIsReadOrderByCreatedAtDescNotificationIdDesc(
            Long userId,
            NotificationType notificationType,
            Boolean isRead,
            Pageable pageable
        );


    // ==========================================
    // 5. COUNT USER NOTIFICATIONS BY READ STATUS
    // ==========================================

    long countByUserIdAndIsRead(
        Long userId,
        Boolean isRead
    );


    // ==========================================
    // 6. FIND NOTIFICATION BY ID AND OWNER
    // ==========================================

    Optional<Notification> findByNotificationIdAndUserId(
        Long notificationId,
        Long userId
    );


    // ==========================================
    // 7. LOCK NOTIFICATION FOR UPDATE
    // ==========================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT n
        FROM Notification n
        WHERE n.notificationId = :notificationId
        AND n.userId = :userId
        """)
    Optional<Notification> findByIdAndUserIdForUpdate(
        @Param("notificationId") Long notificationId,
        @Param("userId") Long userId
    );

}
