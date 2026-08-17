package com.ecommerce.notification.controller;

import com.ecommerce.notification.dto.NotificationDTO;
import com.ecommerce.notification.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Notification", description = "Notification management APIs")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get notifications by user ID", description = "Retrieves all notifications for a specific user ordered by creation date descending")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Notifications retrieved successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid user ID")
    })
    public ResponseEntity<List<NotificationDTO>> getNotificationsByUserId(
            @Parameter(description = "User ID") @PathVariable UUID userId) {
        log.info("GET /api/notifications/user/{}", userId);
        List<NotificationDTO> notifications = notificationService.getNotificationsByUserId(userId);
        return ResponseEntity.ok(notifications);
    }

    @PutMapping("/{id}/read")
    @Operation(summary = "Mark notification as read", description = "Marks a specific notification as read")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Notification marked as read"),
            @ApiResponse(responseCode = "404", description = "Notification not found")
    })
    public ResponseEntity<NotificationDTO> markAsRead(
            @Parameter(description = "Notification ID") @PathVariable UUID id) {
        log.info("PUT /api/notifications/{}/read", id);
        NotificationDTO notification = notificationService.markAsRead(id);
        return ResponseEntity.ok(notification);
    }

    @PutMapping("/user/{userId}/read-all")
    @Operation(summary = "Mark all notifications as read", description = "Marks all notifications for a specific user as read")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "All notifications marked as read"),
            @ApiResponse(responseCode = "400", description = "Invalid user ID")
    })
    public ResponseEntity<Void> markAllAsRead(
            @Parameter(description = "User ID") @PathVariable UUID userId) {
        log.info("PUT /api/notifications/user/{}/read-all", userId);
        notificationService.markAllAsRead(userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/user/{userId}/unread-count")
    @Operation(summary = "Get unread notification count", description = "Returns the count of unread notifications for a specific user")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Unread count retrieved successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid user ID")
    })
    public ResponseEntity<Long> getUnreadCount(
            @Parameter(description = "User ID") @PathVariable UUID userId) {
        log.debug("GET /api/notifications/user/{}/unread-count", userId);
        long count = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(count);
    }

    @PostMapping("/send")
    @Operation(summary = "Send a notification", description = "Creates and sends a new notification")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Notification sent successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid notification data")
    })
    public ResponseEntity<NotificationDTO> sendNotification(
            @Valid @RequestBody NotificationDTO notificationDTO) {
        log.info("POST /api/notifications/send - type: {}, userId: {}",
                notificationDTO.getType(), notificationDTO.getUserId());
        NotificationDTO sentNotification = notificationService.sendNotification(notificationDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(sentNotification);
    }
}
