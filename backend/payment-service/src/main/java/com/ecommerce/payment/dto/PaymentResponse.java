package com.ecommerce.payment.dto;

import com.ecommerce.payment.entity.Payment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentResponse implements Serializable {

    private UUID id;
    private UUID orderId;
    private UUID userId;
    private BigDecimal amount;
    private Payment.PaymentStatus status;
    private String transactionId;
    private Payment.PaymentMethod method;
    private LocalDateTime createdAt;

    public static PaymentResponse fromEntity(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .orderId(payment.getOrderId())
                .userId(payment.getUserId())
                .amount(payment.getAmount())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .method(payment.getMethod())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
