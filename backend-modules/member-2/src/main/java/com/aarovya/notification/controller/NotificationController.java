
package com.aarovya.notification.controller;

import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.dto.PageResponse;

import com.aarovya.notification.dto.NotificationReadRequest;
import com.aarovya.notification.dto.NotificationResponse;

import com.aarovya.notification.enums.NotificationType;

import com.aarovya.notification.service.NotificationService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {


    // ==========================================
    // 1. DEPENDENCY
    // ==========================================

    private final NotificationService notificationService;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public NotificationController(
            NotificationService notificationService) {

        this.notificationService = notificationService;
    }


    // ==========================================
    // 3. GET USER NOTIFICATIONS
    // ==========================================

    @GetMapping
    public ResponseEntity<PageResponse<NotificationResponse>>
            getNotifications(

                @RequestParam(
                        name = "notificationType",
                        required = false)
                NotificationType notificationType,

                @RequestParam(
                        name = "isRead",
                        required = false)
                Boolean isRead,

                @RequestParam(
                        name = "page",
                        defaultValue = "0")
                int page,

                @RequestParam(
                        name = "size",
                        defaultValue = "20")
                int size) {

        return ResponseEntity.ok(

                notificationService.getNotifications(
                        notificationType,
                        isRead,
                        page,
                        size)
        );
    }


    // ==========================================
    // 4. MARK NOTIFICATION AS READ
    // ==========================================

    @PatchMapping("/{notificationId}")
    public ResponseEntity<NotificationResponse>
            markAsRead(

                @PathVariable("notificationId")
                Long notificationId,

                @Valid
                @RequestBody
                NotificationReadRequest request) {

        return ResponseEntity.ok(

                notificationService.markAsRead(
                        notificationId,
                        request)
        );
    }

}
