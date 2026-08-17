package com.ecommerce.notification.service.impl;

import com.ecommerce.notification.dto.NotificationDTO;
import com.ecommerce.notification.entity.Notification;
import com.ecommerce.notification.entity.Notification.NotificationStatus;
import com.ecommerce.notification.entity.Notification.NotificationType;
import com.ecommerce.notification.exception.NotificationNotFoundException;
import com.ecommerce.notification.repository.NotificationRepository;
import com.ecommerce.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String UNREAD_COUNT_KEY_PREFIX = "notification:unread:";
    private static final long CACHE_TTL_MINUTES = 30;

    @Override
    public NotificationDTO sendNotification(NotificationDTO notificationDTO) {
        log.info("Sending notification to user: {}, type: {}", notificationDTO.getUserId(), notificationDTO.getType());

        Notification notification = mapToEntity(notificationDTO);

        switch (notification.getType()) {
            case EMAIL -> sendEmail(notification);
            case PUSH -> sendPush(notification);
            case SMS -> sendSms(notification);
        }

        Notification savedNotification = notificationRepository.save(notification);
        invalidateUnreadCountCache(savedNotification.getUserId());

        log.info("Notification sent and persisted with id: {}", savedNotification.getId());
        return mapToDTO(savedNotification);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationDTO> getNotificationsByUserId(UUID userId) {
        log.debug("Fetching notifications for user: {}", userId);
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return notifications.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public NotificationDTO markAsRead(UUID notificationId) {
        log.info("Marking notification as read: {}", notificationId);
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new NotificationNotFoundException(
                        "Notification not found with id: " + notificationId));

        notification.setReadStatus(true);
        Notification updatedNotification = notificationRepository.save(notification);
        invalidateUnreadCountCache(updatedNotification.getUserId());

        return mapToDTO(updatedNotification);
    }

    @Override
    public void markAllAsRead(UUID userId) {
        log.info("Marking all notifications as read for user: {}", userId);
        int updatedCount = notificationRepository.markAllAsReadByUserId(userId);
        invalidateUnreadCountCache(userId);
        log.info("Marked {} notifications as read for user: {}", updatedCount, userId);
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(UUID userId) {
        String cacheKey = UNREAD_COUNT_KEY_PREFIX + userId;

        Object cachedCount = redisTemplate.opsForValue().get(cacheKey);
        if (cachedCount != null) {
            log.debug("Returning cached unread count for user: {}", userId);
            return ((Number) cachedCount).longValue();
        }

        long count = notificationRepository.countByUserIdAndReadStatus(userId, false);
        redisTemplate.opsForValue().set(cacheKey, count, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
        log.debug("Unread count for user {}: {}", userId, count);
        return count;
    }

    @Override
    public NotificationDTO sendEmailNotification(UUID userId, String recipientEmail, String title, String message) {
        log.info("Sending email notification to user: {}, email: {}", userId, recipientEmail);

        Notification notification = Notification.builder()
                .userId(userId)
                .type(NotificationType.EMAIL)
                .title(title)
                .message(message)
                .recipientEmail(recipientEmail)
                .channel("email")
                .status(NotificationStatus.PENDING)
                .metadata(new HashMap<>())
                .build();

        sendEmail(notification);
        Notification savedNotification = notificationRepository.save(notification);
        invalidateUnreadCountCache(userId);

        return mapToDTO(savedNotification);
    }

    @Override
    public NotificationDTO sendPushNotification(UUID userId, String title, String message) {
        log.info("Sending push notification to user: {}", userId);

        Notification notification = Notification.builder()
                .userId(userId)
                .type(NotificationType.PUSH)
                .title(title)
                .message(message)
                .channel("push")
                .status(NotificationStatus.PENDING)
                .metadata(new HashMap<>())
                .build();

        sendPush(notification);
        Notification savedNotification = notificationRepository.save(notification);
        invalidateUnreadCountCache(userId);

        return mapToDTO(savedNotification);
    }

    private void sendEmail(Notification notification) {
        try {
            // Mock email sending - in production, integrate with SMTP/SendGrid/SES
            log.info("[MOCK EMAIL] Sending email to: {}, Subject: {}, Body: {}",
                    notification.getRecipientEmail(),
                    notification.getTitle(),
                    notification.getMessage());

            // Simulate successful send
            notification.setStatus(NotificationStatus.SENT);
            notification.setSentAt(LocalDateTime.now());

            log.info("[MOCK EMAIL] Email sent successfully to: {}", notification.getRecipientEmail());
        } catch (Exception e) {
            log.error("Failed to send email notification: {}", e.getMessage(), e);
            notification.setStatus(NotificationStatus.FAILED);
        }
    }

    private void sendPush(Notification notification) {
        try {
            // Mock push notification - in production, integrate with FCM/APNs
            log.info("[MOCK PUSH] Sending push notification to user: {}, Title: {}, Body: {}",
                    notification.getUserId(),
                    notification.getTitle(),
                    notification.getMessage());

            // Simulate successful send
            notification.setStatus(NotificationStatus.SENT);
            notification.setSentAt(LocalDateTime.now());

            log.info("[MOCK PUSH] Push notification sent successfully to user: {}", notification.getUserId());
        } catch (Exception e) {
            log.error("Failed to send push notification: {}", e.getMessage(), e);
            notification.setStatus(NotificationStatus.FAILED);
        }
    }

    private void sendSms(Notification notification) {
        try {
            // Mock SMS sending - in production, integrate with Twilio/SNS
            log.info("[MOCK SMS] Sending SMS to: {}, Message: {}",
                    notification.getRecipientPhone(),
                    notification.getMessage());

            // Simulate successful send
            notification.setStatus(NotificationStatus.SENT);
            notification.setSentAt(LocalDateTime.now());

            log.info("[MOCK SMS] SMS sent successfully to: {}", notification.getRecipientPhone());
        } catch (Exception e) {
            log.error("Failed to send SMS notification: {}", e.getMessage(), e);
            notification.setStatus(NotificationStatus.FAILED);
        }
    }

    private void invalidateUnreadCountCache(UUID userId) {
        String cacheKey = UNREAD_COUNT_KEY_PREFIX + userId;
        redisTemplate.delete(cacheKey);
        log.debug("Invalidated unread count cache for user: {}", userId);
    }

    private NotificationDTO mapToDTO(Notification notification) {
        return NotificationDTO.builder()
                .id(notification.getId())
                .userId(notification.getUserId())
                .type(notification.getType())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .status(notification.getStatus())
                .channel(notification.getChannel())
                .recipientEmail(notification.getRecipientEmail())
                .recipientPhone(notification.getRecipientPhone())
                .metadata(notification.getMetadata())
                .readStatus(notification.isReadStatus())
                .createdAt(notification.getCreatedAt())
                .sentAt(notification.getSentAt())
                .build();
    }

    private Notification mapToEntity(NotificationDTO dto) {
        return Notification.builder()
                .userId(dto.getUserId())
                .type(dto.getType())
                .title(dto.getTitle())
                .message(dto.getMessage())
                .status(dto.getStatus() != null ? dto.getStatus() : NotificationStatus.PENDING)
                .channel(dto.getChannel())
                .recipientEmail(dto.getRecipientEmail())
                .recipientPhone(dto.getRecipientPhone())
                .metadata(dto.getMetadata() != null ? dto.getMetadata() : new HashMap<>())
                .build();
    }
}
