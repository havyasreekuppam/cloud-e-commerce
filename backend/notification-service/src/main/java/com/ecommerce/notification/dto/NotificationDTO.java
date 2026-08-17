package com.ecommerce.notification.dto;

import com.ecommerce.notification.entity.Notification.NotificationStatus;
import com.ecommerce.notification.entity.Notification.NotificationType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {

    private UUID id;

    @NotNull(message = "User ID is required")
    private UUID userId;

    @NotNull(message = "Notification type is required")
    private NotificationType type;

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    private NotificationStatus status;

    private String channel;

    @Email(message = "Invalid email format")
    private String recipientEmail;

    private String recipientPhone;

    private Map<String, Object> metadata;

    private boolean readStatus;

    private LocalDateTime createdAt;

    private LocalDateTime sentAt;
}
