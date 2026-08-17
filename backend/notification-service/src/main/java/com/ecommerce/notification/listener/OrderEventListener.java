package com.ecommerce.notification.listener;

import com.ecommerce.notification.service.NotificationService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {

    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "order-events", groupId = "${spring.kafka.consumer.group-id}")
    public void handleOrderEvent(String message) {
        log.info("Received order event: {}", message);

        try {
            Map<String, Object> event = parseEvent(message);
            String eventType = (String) event.get("eventType");
            String userId = (String) event.get("userId");
            String orderId = (String) event.get("orderId");
            String email = (String) event.get("email");

            if (userId == null || eventType == null) {
                log.warn("Invalid order event - missing userId or eventType: {}", message);
                return;
            }

            UUID userUuid = UUID.fromString(userId);

            switch (eventType) {
                case "ORDER_CREATED" -> handleOrderCreated(userUuid, orderId, email);
                case "ORDER_SHIPPED" -> handleOrderShipped(userUuid, orderId, email);
                case "ORDER_DELIVERED" -> handleOrderDelivered(userUuid, orderId, email);
                default -> log.debug("Unhandled order event type: {}", eventType);
            }
        } catch (Exception e) {
            log.error("Error processing order event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "payment-events", groupId = "${spring.kafka.consumer.group-id}")
    public void handlePaymentEvent(String message) {
        log.info("Received payment event: {}", message);

        try {
            Map<String, Object> event = parseEvent(message);
            String eventType = (String) event.get("eventType");
            String userId = (String) event.get("userId");
            String orderId = (String) event.get("orderId");
            String email = (String) event.get("email");
            Object amountObj = event.get("amount");
            String amount = amountObj != null ? amountObj.toString() : "N/A";

            if (userId == null || eventType == null) {
                log.warn("Invalid payment event - missing userId or eventType: {}", message);
                return;
            }

            UUID userUuid = UUID.fromString(userId);

            switch (eventType) {
                case "PAYMENT_SUCCESS" -> handlePaymentSuccess(userUuid, orderId, email, amount);
                case "PAYMENT_FAILED" -> handlePaymentFailed(userUuid, orderId, email, amount);
                default -> log.debug("Unhandled payment event type: {}", eventType);
            }
        } catch (Exception e) {
            log.error("Error processing payment event: {}", e.getMessage(), e);
        }
    }

    private void handleOrderCreated(UUID userId, String orderId, String email) {
        log.info("Processing ORDER_CREATED for user: {}, order: {}", userId, orderId);

        String title = "Order Confirmation";
        String messageBody = String.format(
                "Your order #%s has been successfully placed. We'll notify you when it ships.",
                orderId != null ? orderId : "N/A");

        if (email != null && !email.isBlank()) {
            notificationService.sendEmailNotification(userId, email, title, messageBody);
        }
        notificationService.sendPushNotification(userId, title, messageBody);
    }

    private void handleOrderShipped(UUID userId, String orderId, String email) {
        log.info("Processing ORDER_SHIPPED for user: {}, order: {}", userId, orderId);

        String title = "Order Shipped";
        String messageBody = String.format(
                "Great news! Your order #%s has been shipped and is on its way to you.",
                orderId != null ? orderId : "N/A");

        if (email != null && !email.isBlank()) {
            notificationService.sendEmailNotification(userId, email, title, messageBody);
        }
        notificationService.sendPushNotification(userId, title, messageBody);
    }

    private void handleOrderDelivered(UUID userId, String orderId, String email) {
        log.info("Processing ORDER_DELIVERED for user: {}, order: {}", userId, orderId);

        String title = "Order Delivered";
        String messageBody = String.format(
                "Your order #%s has been delivered. We hope you enjoy your purchase!",
                orderId != null ? orderId : "N/A");

        if (email != null && !email.isBlank()) {
            notificationService.sendEmailNotification(userId, email, title, messageBody);
        }
        notificationService.sendPushNotification(userId, title, messageBody);
    }

    private void handlePaymentSuccess(UUID userId, String orderId, String email, String amount) {
        log.info("Processing PAYMENT_SUCCESS for user: {}, order: {}", userId, orderId);

        String title = "Payment Successful";
        String messageBody = String.format(
                "Your payment of $%s for order #%s has been successfully processed.",
                amount, orderId != null ? orderId : "N/A");

        if (email != null && !email.isBlank()) {
            notificationService.sendEmailNotification(userId, email, title, messageBody);
        }
        notificationService.sendPushNotification(userId, title, messageBody);
    }

    private void handlePaymentFailed(UUID userId, String orderId, String email, String amount) {
        log.info("Processing PAYMENT_FAILED for user: {}, order: {}", userId, orderId);

        String title = "Payment Failed";
        String messageBody = String.format(
                "Your payment of $%s for order #%s has failed. Please update your payment method and try again.",
                amount, orderId != null ? orderId : "N/A");

        if (email != null && !email.isBlank()) {
            notificationService.sendEmailNotification(userId, email, title, messageBody);
        }
        notificationService.sendPushNotification(userId, title, messageBody);
    }

    private Map<String, Object> parseEvent(String message) throws JsonProcessingException {
        return objectMapper.readValue(message, new TypeReference<Map<String, Object>>() {});
    }
}
