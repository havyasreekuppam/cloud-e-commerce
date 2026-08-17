package com.ecommerce.notification.service;

import com.ecommerce.notification.dto.NotificationDTO;

import java.util.List;
import java.util.UUID;

public interface NotificationService {

    NotificationDTO sendNotification(NotificationDTO notificationDTO);

    List<NotificationDTO> getNotificationsByUserId(UUID userId);

    NotificationDTO markAsRead(UUID notificationId);

    void markAllAsRead(UUID userId);

    long getUnreadCount(UUID userId);

    NotificationDTO sendEmailNotification(UUID userId, String recipientEmail, String title, String message);

    NotificationDTO sendPushNotification(UUID userId, String title, String message);
}
