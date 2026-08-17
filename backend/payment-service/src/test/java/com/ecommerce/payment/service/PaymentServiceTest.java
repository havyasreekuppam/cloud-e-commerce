package com.ecommerce.payment.service;

import com.ecommerce.payment.dto.PaymentRequest;
import com.ecommerce.payment.dto.PaymentResponse;
import com.ecommerce.payment.entity.Payment;
import com.ecommerce.payment.exception.PaymentNotFoundException;
import com.ecommerce.payment.exception.PaymentProcessingException;
import com.ecommerce.payment.repository.PaymentRepository;
import com.ecommerce.payment.service.impl.PaymentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private KafkaTemplate<String, String> kafkaTemplate;

    @InjectMocks
    private PaymentServiceImpl paymentService;

    private PaymentRequest paymentRequest;
    private Payment payment;
    private UUID paymentId;
    private UUID orderId;
    private UUID userId;

    @BeforeEach
    void setUp() {
        paymentId = UUID.randomUUID();
        orderId = UUID.randomUUID();
        userId = UUID.randomUUID();

        paymentRequest = PaymentRequest.builder()
                .orderId(orderId)
                .userId(userId)
                .amount(new BigDecimal("99.99"))
                .method(Payment.PaymentMethod.CREDIT_CARD)
                .build();

        payment = Payment.builder()
                .id(paymentId)
                .orderId(orderId)
                .userId(userId)
                .amount(new BigDecimal("99.99"))
                .status(Payment.PaymentStatus.SUCCESS)
                .transactionId("TXN-ABC123DEF456GH-1234567890")
                .method(Payment.PaymentMethod.CREDIT_CARD)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("Process payment - should create payment and return response")
    void processPayment_ShouldCreatePaymentAndReturnResponse() {
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> {
            Payment saved = invocation.getArgument(0);
            saved.setId(paymentId);
            saved.setCreatedAt(LocalDateTime.now());
            return saved;
        });
        when(kafkaTemplate.send(anyString(), anyString(), anyString()))
                .thenReturn(CompletableFuture.completedFuture(null));

        PaymentResponse response = paymentService.processPayment(paymentRequest);

        assertThat(response).isNotNull();
        assertThat(response.getOrderId()).isEqualTo(orderId);
        assertThat(response.getUserId()).isEqualTo(userId);
        assertThat(response.getAmount()).isEqualByComparingTo(new BigDecimal("99.99"));
        assertThat(response.getMethod()).isEqualTo(Payment.PaymentMethod.CREDIT_CARD);
        assertThat(response.getTransactionId()).isNotNull();
        assertThat(response.getStatus()).isIn(Payment.PaymentStatus.SUCCESS, Payment.PaymentStatus.FAILED);

        verify(paymentRepository, times(2)).save(any(Payment.class));
        verify(kafkaTemplate).send(anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Get payment by ID - should return payment when found")
    void getPaymentById_WhenFound_ShouldReturnPayment() {
        when(paymentRepository.findById(paymentId)).thenReturn(Optional.of(payment));

        PaymentResponse response = paymentService.getPaymentById(paymentId);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(paymentId);
        assertThat(response.getOrderId()).isEqualTo(orderId);
        assertThat(response.getStatus()).isEqualTo(Payment.PaymentStatus.SUCCESS);
        assertThat(response.getTransactionId()).isEqualTo("TXN-ABC123DEF456GH-1234567890");

        verify(paymentRepository).findById(paymentId);
    }

    @Test
    @DisplayName("Get payment by ID - should throw exception when not found")
    void getPaymentById_WhenNotFound_ShouldThrowException() {
        UUID nonExistentId = UUID.randomUUID();
        when(paymentRepository.findById(nonExistentId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> paymentService.getPaymentById(nonExistentId))
                .isInstanceOf(PaymentNotFoundException.class)
                .hasMessageContaining("Payment not found with ID:");

        verify(paymentRepository).findById(nonExistentId);
    }

    @Test
    @DisplayName("Refund payment - should refund successful payment")
    void refundPayment_WhenPaymentIsSuccessful_ShouldRefund() {
        when(paymentRepository.findById(paymentId)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(kafkaTemplate.send(anyString(), anyString(), anyString()))
                .thenReturn(CompletableFuture.completedFuture(null));

        PaymentResponse response = paymentService.refundPayment(paymentId);

        assertThat(response).isNotNull();
        assertThat(response.getStatus()).isEqualTo(Payment.PaymentStatus.REFUNDED);
        assertThat(response.getId()).isEqualTo(paymentId);

        verify(paymentRepository).findById(paymentId);
        verify(paymentRepository).save(any(Payment.class));
        verify(kafkaTemplate).send(anyString(), anyString(), anyString());
    }

    @Test
    @DisplayName("Refund payment - should throw exception when payment not found")
    void refundPayment_WhenPaymentNotFound_ShouldThrowException() {
        UUID nonExistentId = UUID.randomUUID();
        when(paymentRepository.findById(nonExistentId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> paymentService.refundPayment(nonExistentId))
                .isInstanceOf(PaymentNotFoundException.class)
                .hasMessageContaining("Payment not found with ID:");

        verify(paymentRepository).findById(nonExistentId);
        verify(paymentRepository, never()).save(any(Payment.class));
    }

    @Test
    @DisplayName("Refund payment - should throw exception when payment status is not SUCCESS")
    void refundPayment_WhenPaymentNotSuccessful_ShouldThrowException() {
        payment.setStatus(Payment.PaymentStatus.FAILED);
        when(paymentRepository.findById(paymentId)).thenReturn(Optional.of(payment));

        assertThatThrownBy(() -> paymentService.refundPayment(paymentId))
                .isInstanceOf(PaymentProcessingException.class)
                .hasMessageContaining("Cannot refund payment with status: FAILED");

        verify(paymentRepository).findById(paymentId);
        verify(paymentRepository, never()).save(any(Payment.class));
    }

    @Test
    @DisplayName("Refund payment - should throw exception when payment is already refunded")
    void refundPayment_WhenAlreadyRefunded_ShouldThrowException() {
        payment.setStatus(Payment.PaymentStatus.REFUNDED);
        when(paymentRepository.findById(paymentId)).thenReturn(Optional.of(payment));

        assertThatThrownBy(() -> paymentService.refundPayment(paymentId))
                .isInstanceOf(PaymentProcessingException.class)
                .hasMessageContaining("Cannot refund payment with status: REFUNDED");

        verify(paymentRepository).findById(paymentId);
        verify(paymentRepository, never()).save(any(Payment.class));
    }

    @Test
    @DisplayName("Get payment by order ID - should return payment when found")
    void getPaymentByOrderId_WhenFound_ShouldReturnPayment() {
        when(paymentRepository.findByOrderId(orderId)).thenReturn(Optional.of(payment));

        PaymentResponse response = paymentService.getPaymentByOrderId(orderId);

        assertThat(response).isNotNull();
        assertThat(response.getOrderId()).isEqualTo(orderId);

        verify(paymentRepository).findByOrderId(orderId);
    }

    @Test
    @DisplayName("Get payment by order ID - should throw exception when not found")
    void getPaymentByOrderId_WhenNotFound_ShouldThrowException() {
        UUID nonExistentOrderId = UUID.randomUUID();
        when(paymentRepository.findByOrderId(nonExistentOrderId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> paymentService.getPaymentByOrderId(nonExistentOrderId))
                .isInstanceOf(PaymentNotFoundException.class)
                .hasMessageContaining("Payment not found for order ID:");

        verify(paymentRepository).findByOrderId(nonExistentOrderId);
    }
}
