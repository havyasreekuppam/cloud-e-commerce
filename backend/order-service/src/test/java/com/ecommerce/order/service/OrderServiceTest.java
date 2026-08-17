package com.ecommerce.order.service;

import com.ecommerce.order.dto.CheckoutRequest;
import com.ecommerce.order.dto.OrderDTO;
import com.ecommerce.order.entity.*;
import com.ecommerce.order.exception.CartEmptyException;
import com.ecommerce.order.exception.OrderNotFoundException;
import com.ecommerce.order.grpc.PaymentGrpcClient;
import com.ecommerce.order.repository.CartRepository;
import com.ecommerce.order.repository.OrderRepository;
import com.ecommerce.order.service.impl.OrderServiceImpl;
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
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private PaymentGrpcClient paymentGrpcClient;

    @Mock
    private KafkaTemplate<String, Object> kafkaTemplate;

    @InjectMocks
    private OrderServiceImpl orderService;

    private UUID userId;
    private UUID orderId;
    private UUID productId;
    private Cart cart;
    private Order order;
    private CheckoutRequest checkoutRequest;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        orderId = UUID.randomUUID();
        productId = UUID.randomUUID();

        CartItem cartItem = CartItem.builder()
                .id(UUID.randomUUID())
                .productId(productId)
                .productName("Test Product")
                .quantity(2)
                .price(new BigDecimal("29.99"))
                .build();

        cart = Cart.builder()
                .id(UUID.randomUUID())
                .userId(userId)
                .items(new ArrayList<>(List.of(cartItem)))
                .totalAmount(new BigDecimal("59.98"))
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        cartItem.setCart(cart);

        OrderItem orderItem = OrderItem.builder()
                .id(UUID.randomUUID())
                .productId(productId)
                .productName("Test Product")
                .quantity(2)
                .price(new BigDecimal("29.99"))
                .subtotal(new BigDecimal("59.98"))
                .build();

        order = Order.builder()
                .id(orderId)
                .userId(userId)
                .items(new ArrayList<>(List.of(orderItem)))
                .totalAmount(new BigDecimal("59.98"))
                .status(Order.OrderStatus.CONFIRMED)
                .shippingAddress("123 Main St")
                .paymentId(UUID.randomUUID())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        orderItem.setOrder(order);

        checkoutRequest = CheckoutRequest.builder()
                .shippingAddress("123 Main St")
                .paymentMethod("CREDIT_CARD")
                .build();
    }

    @Test
    @DisplayName("Should create order successfully from cart")
    void createOrder_Success() {
        UUID paymentId = UUID.randomUUID();

        when(cartRepository.findByUserId(userId)).thenReturn(Optional.of(cart));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order savedOrder = invocation.getArgument(0);
            if (savedOrder.getId() == null) {
                savedOrder.setId(orderId);
            }
            return savedOrder;
        });
        when(paymentGrpcClient.processPayment(any(), any(), any(), anyString())).thenReturn(paymentId);
        when(kafkaTemplate.send(anyString(), anyString(), any())).thenReturn(null);

        OrderDTO result = orderService.createOrder(userId, checkoutRequest);

        assertThat(result).isNotNull();
        assertThat(result.getUserId()).isEqualTo(userId);
        assertThat(result.getStatus()).isEqualTo(Order.OrderStatus.CONFIRMED);
        assertThat(result.getShippingAddress()).isEqualTo("123 Main St");
        assertThat(result.getPaymentId()).isEqualTo(paymentId);

        verify(cartRepository).findByUserId(userId);
        verify(orderRepository, times(2)).save(any(Order.class));
        verify(paymentGrpcClient).processPayment(any(), eq(userId), any(), eq("CREDIT_CARD"));
        verify(cartRepository).save(any(Cart.class));
    }

    @Test
    @DisplayName("Should throw CartEmptyException when cart not found")
    void createOrder_CartNotFound() {
        when(cartRepository.findByUserId(userId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.createOrder(userId, checkoutRequest))
                .isInstanceOf(CartEmptyException.class)
                .hasMessageContaining("Cart not found");

        verify(orderRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should throw CartEmptyException when cart is empty")
    void createOrder_EmptyCart() {
        cart.setItems(new ArrayList<>());
        when(cartRepository.findByUserId(userId)).thenReturn(Optional.of(cart));

        assertThatThrownBy(() -> orderService.createOrder(userId, checkoutRequest))
                .isInstanceOf(CartEmptyException.class)
                .hasMessageContaining("Cart is empty");

        verify(orderRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should get order by ID successfully")
    void getOrderById_Success() {
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));

        OrderDTO result = orderService.getOrderById(orderId);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(orderId);
        assertThat(result.getUserId()).isEqualTo(userId);
        assertThat(result.getTotalAmount()).isEqualByComparingTo(new BigDecimal("59.98"));

        verify(orderRepository).findById(orderId);
    }

    @Test
    @DisplayName("Should throw OrderNotFoundException when order not found")
    void getOrderById_NotFound() {
        when(orderRepository.findById(orderId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.getOrderById(orderId))
                .isInstanceOf(OrderNotFoundException.class)
                .hasMessageContaining("Order not found");

        verify(orderRepository).findById(orderId);
    }

    @Test
    @DisplayName("Should get orders by user ID")
    void getOrdersByUserId_Success() {
        when(orderRepository.findByUserIdOrderByCreatedAtDesc(userId)).thenReturn(List.of(order));

        List<OrderDTO> results = orderService.getOrdersByUserId(userId);

        assertThat(results).isNotNull();
        assertThat(results).hasSize(1);
        assertThat(results.get(0).getUserId()).isEqualTo(userId);

        verify(orderRepository).findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Test
    @DisplayName("Should update order status successfully")
    void updateOrderStatus_Success() {
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(kafkaTemplate.send(anyString(), anyString(), any())).thenReturn(null);

        OrderDTO result = orderService.updateOrderStatus(orderId, Order.OrderStatus.SHIPPED);

        assertThat(result).isNotNull();
        assertThat(result.getStatus()).isEqualTo(Order.OrderStatus.SHIPPED);

        verify(orderRepository).findById(orderId);
        verify(orderRepository).save(any(Order.class));
    }

    @Test
    @DisplayName("Should cancel order successfully")
    void cancelOrder_Success() {
        order.setStatus(Order.OrderStatus.CONFIRMED);
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(kafkaTemplate.send(anyString(), anyString(), any())).thenReturn(null);

        OrderDTO result = orderService.cancelOrder(orderId);

        assertThat(result).isNotNull();
        assertThat(result.getStatus()).isEqualTo(Order.OrderStatus.CANCELLED);

        verify(orderRepository).findById(orderId);
        verify(orderRepository).save(any(Order.class));
    }

    @Test
    @DisplayName("Should throw IllegalStateException when cancelling shipped order")
    void cancelOrder_AlreadyShipped() {
        order.setStatus(Order.OrderStatus.SHIPPED);
        when(orderRepository.findById(orderId)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.cancelOrder(orderId))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Cannot cancel order");

        verify(orderRepository).findById(orderId);
        verify(orderRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should throw OrderNotFoundException when cancelling non-existent order")
    void cancelOrder_NotFound() {
        when(orderRepository.findById(orderId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.cancelOrder(orderId))
                .isInstanceOf(OrderNotFoundException.class);

        verify(orderRepository).findById(orderId);
        verify(orderRepository, never()).save(any());
    }
}
