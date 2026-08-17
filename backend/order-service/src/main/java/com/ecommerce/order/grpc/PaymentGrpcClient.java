package com.ecommerce.order.grpc;

import io.grpc.ManagedChannel;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.client.inject.GrpcClient;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

@Component
@Slf4j
public class PaymentGrpcClient {

    @GrpcClient("payment-service")
    private ManagedChannel paymentChannel;

    public UUID processPayment(UUID orderId, UUID userId, BigDecimal amount, String paymentMethod) {
        log.info("Processing payment via gRPC. Order: {}, User: {}, Amount: {}, Method: {}",
                orderId, userId, amount, paymentMethod);

        try {
            PaymentServiceGrpc.PaymentServiceBlockingStub stub =
                    PaymentServiceGrpc.newBlockingStub(paymentChannel);

            ProcessPaymentRequest request = ProcessPaymentRequest.newBuilder()
                    .setOrderId(orderId.toString())
                    .setUserId(userId.toString())
                    .setAmount(amount.toPlainString())
                    .setMethod(paymentMethod)
                    .build();

            PaymentResponseProto response = stub.processPayment(request);

            UUID paymentId = UUID.fromString(response.getId());
            log.info("Payment processed successfully. Payment ID: {}", paymentId);
            return paymentId;
        } catch (Exception e) {
            log.error("Error calling payment service via gRPC", e);
            throw new RuntimeException("Payment service communication error: " + e.getMessage(), e);
        }
    }
}
