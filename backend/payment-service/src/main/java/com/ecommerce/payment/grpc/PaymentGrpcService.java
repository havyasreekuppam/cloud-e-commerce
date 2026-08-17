package com.ecommerce.payment.grpc;

import com.ecommerce.payment.dto.PaymentRequest;
import com.ecommerce.payment.dto.PaymentResponse;
import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.service.PaymentService;
import io.grpc.stub.StreamObserver;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.server.service.GrpcService;

import java.math.BigDecimal;
import java.util.UUID;

@GrpcService
@RequiredArgsConstructor
@Slf4j
public class PaymentGrpcService extends PaymentServiceGrpc.PaymentServiceImplBase {

    private final PaymentService paymentService;

    @Override
    public void processPayment(ProcessPaymentRequest request,
                               StreamObserver<PaymentResponseProto> responseObserver) {
        log.info("gRPC: Processing payment for order: {}", request.getOrderId());

        try {
            PaymentRequest paymentRequest = PaymentRequest.builder()
                    .orderId(UUID.fromString(request.getOrderId()))
                    .userId(UUID.fromString(request.getUserId()))
                    .amount(new BigDecimal(request.getAmount()))
                    .method(Payment.PaymentMethod.valueOf(request.getMethod()))
                    .build();

            PaymentResponse response = paymentService.processPayment(paymentRequest);

            PaymentResponseProto grpcResponse = PaymentResponseProto.newBuilder()
                    .setId(response.getId().toString())
                    .setOrderId(response.getOrderId().toString())
                    .setUserId(response.getUserId().toString())
                    .setAmount(response.getAmount().toPlainString())
                    .setStatus(response.getStatus().name())
                    .setTransactionId(response.getTransactionId())
                    .setMethod(response.getMethod().name())
                    .setCreatedAt(response.getCreatedAt().toString())
                    .build();

            responseObserver.onNext(grpcResponse);
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("gRPC: Error processing payment", e);
            responseObserver.onError(io.grpc.Status.INTERNAL
                    .withDescription(e.getMessage())
                    .asRuntimeException());
        }
    }

    @Override
    public void getPaymentStatus(GetPaymentStatusRequest request,
                                 StreamObserver<PaymentResponseProto> responseObserver) {
        log.info("gRPC: Getting payment status for ID: {}", request.getPaymentId());

        try {
            PaymentResponse response = paymentService.getPaymentById(UUID.fromString(request.getPaymentId()));

            PaymentResponseProto grpcResponse = PaymentResponseProto.newBuilder()
                    .setId(response.getId().toString())
                    .setOrderId(response.getOrderId().toString())
                    .setUserId(response.getUserId().toString())
                    .setAmount(response.getAmount().toPlainString())
                    .setStatus(response.getStatus().name())
                    .setTransactionId(response.getTransactionId())
                    .setMethod(response.getMethod().name())
                    .setCreatedAt(response.getCreatedAt().toString())
                    .build();

            responseObserver.onNext(grpcResponse);
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("gRPC: Error getting payment status", e);
            responseObserver.onError(io.grpc.Status.NOT_FOUND
                    .withDescription(e.getMessage())
                    .asRuntimeException());
        }
    }

    @Override
    public void refundPayment(RefundPaymentRequest request,
                              StreamObserver<PaymentResponseProto> responseObserver) {
        log.info("gRPC: Processing refund for payment ID: {}", request.getPaymentId());

        try {
            PaymentResponse response = paymentService.refundPayment(UUID.fromString(request.getPaymentId()));

            PaymentResponseProto grpcResponse = PaymentResponseProto.newBuilder()
                    .setId(response.getId().toString())
                    .setOrderId(response.getOrderId().toString())
                    .setUserId(response.getUserId().toString())
                    .setAmount(response.getAmount().toPlainString())
                    .setStatus(response.getStatus().name())
                    .setTransactionId(response.getTransactionId())
                    .setMethod(response.getMethod().name())
                    .setCreatedAt(response.getCreatedAt().toString())
                    .build();

            responseObserver.onNext(grpcResponse);
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("gRPC: Error processing refund", e);
            responseObserver.onError(io.grpc.Status.INTERNAL
                    .withDescription(e.getMessage())
                    .asRuntimeException());
        }
    }
}
