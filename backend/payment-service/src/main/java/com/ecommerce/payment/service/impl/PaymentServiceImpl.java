package com.ecommerce.payment.service.impl;

import com.ecommerce.payment.dto.PaymentRequest;
import com.ecommerce.payment.dto.PaymentResponse;
import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.exception.PaymentNotFoundException;
import com.ecommerce.payment.exception.PaymentProcessingException;
import com.ecommerce.payment.repository.PaymentRepository;
import com.ecommerce.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;

    private static final String PAYMENT_EVENTS_TOPIC = "payment-events";
    private static final double SUCCESS_RATE = 0.90;
    private final SecureRandom random = new SecureRandom();

    @Override
    @Transactional
    @CacheEvict(value = "payments", allEntries = true)
    public PaymentResponse processPayment(PaymentRequest request) {
        log.info("Processing payment for order: {}, user: {}, amount: {}, method: {}",
                request.getOrderId(), request.getUserId(), request.getAmount(), request.getMethod());

        String transactionId = generateTransactionId();

        Payment payment = Payment.builder()
                .orderId(request.getOrderId())
                .userId(request.getUserId())
                .amount(request.getAmount())
                .method(request.getMethod())
                .transactionId(transactionId)
                .status(Payment.PaymentStatus.PENDING)
                .build();

        payment = paymentRepository.save(payment);
        log.info("Payment created with ID: {} and transaction ID: {}", payment.getId(), transactionId);

        Payment.PaymentStatus result = simulatePaymentProcessing();
        payment.setStatus(result);
        payment = paymentRepository.save(payment);

        log.info("Payment {} completed with status: {}", payment.getId(), result);

        publishPaymentEvent(payment);

        return PaymentResponse.fromEntity(payment);
    }

    @Override
    @Cacheable(value = "payments", key = "#id")
    public PaymentResponse getPaymentById(UUID id) {
        log.info("Fetching payment by ID: {}", id);
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found with ID: " + id));
        return PaymentResponse.fromEntity(payment);
    }

    @Override
    @Cacheable(value = "payments", key = "'order-' + #orderId")
    public PaymentResponse getPaymentByOrderId(UUID orderId) {
        log.info("Fetching payment by order ID: {}", orderId);
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found for order ID: " + orderId));
        return PaymentResponse.fromEntity(payment);
    }

    @Override
    @Transactional
    @CacheEvict(value = "payments", allEntries = true)
    public PaymentResponse refundPayment(UUID id) {
        log.info("Processing refund for payment ID: {}", id);

        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found with ID: " + id));

        if (payment.getStatus() != Payment.PaymentStatus.SUCCESS) {
            throw new PaymentProcessingException(
                    "Cannot refund payment with status: " + payment.getStatus() + ". Only successful payments can be refunded.");
        }

        payment.setStatus(Payment.PaymentStatus.REFUNDED);
        payment = paymentRepository.save(payment);

        log.info("Payment {} refunded successfully", id);

        publishPaymentEvent(payment);

        return PaymentResponse.fromEntity(payment);
    }

    @Override
    @Cacheable(value = "payments", key = "'user-' + #userId")
    public List<PaymentResponse> getPaymentsByUserId(UUID userId) {
        log.info("Fetching payments for user ID: {}", userId);
        List<Payment> payments = paymentRepository.findByUserId(userId);
        return payments.stream()
                .map(PaymentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    private Payment.PaymentStatus simulatePaymentProcessing() {
        try {
            Thread.sleep(100 + random.nextInt(200));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new PaymentProcessingException("Payment processing was interrupted");
        }

        double randomValue = random.nextDouble();
        if (randomValue < SUCCESS_RATE) {
            return Payment.PaymentStatus.SUCCESS;
        } else {
            return Payment.PaymentStatus.FAILED;
        }
    }

    private String generateTransactionId() {
        return "TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase()
                + "-" + System.currentTimeMillis();
    }

    private void publishPaymentEvent(Payment payment) {
        try {
            String event = String.format(
                    "{\"paymentId\":\"%s\",\"orderId\":\"%s\",\"userId\":\"%s\",\"amount\":%s,\"status\":\"%s\",\"transactionId\":\"%s\",\"method\":\"%s\",\"timestamp\":\"%s\"}",
                    payment.getId(),
                    payment.getOrderId(),
                    payment.getUserId(),
                    payment.getAmount(),
                    payment.getStatus(),
                    payment.getTransactionId(),
                    payment.getMethod(),
                    LocalDateTime.now()
            );
            kafkaTemplate.send(PAYMENT_EVENTS_TOPIC, payment.getOrderId().toString(), event);
            log.info("Payment event published for payment ID: {}", payment.getId());
        } catch (Exception e) {
            log.error("Failed to publish payment event for payment ID: {}", payment.getId(), e);
        }
    }
}
