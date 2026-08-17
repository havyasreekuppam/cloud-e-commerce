package com.ecommerce.order.service.impl;

import com.ecommerce.order.dto.CheckoutRequest;
import com.ecommerce.order.dto.OrderDTO;
import com.ecommerce.order.entity.*;
import com.ecommerce.order.exception.CartEmptyException;
import com.ecommerce.order.exception.OrderNotFoundException;
import com.ecommerce.order.grpc.PaymentGrpcClient;
import com.ecommerce.order.repository.CartRepository;
import com.ecommerce.order.repository.OrderRepository;
import com.ecommerce.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final PaymentGrpcClient paymentGrpcClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    private static final String ORDER_EVENTS_TOPIC = "order-events";

    @Override
    public OrderDTO createOrder(UUID userId, CheckoutRequest checkoutRequest) {
        log.info("Creating order for user: {}", userId);

        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new CartEmptyException("Cart not found for user: " + userId));

        if (cart.getItems().isEmpty()) {
            throw new CartEmptyException("Cart is empty for user: " + userId);
        }

        Order order = Order.builder()
                .userId(userId)
                .totalAmount(cart.getTotalAmount())
                .status(Order.OrderStatus.PENDING)
                .shippingAddress(checkoutRequest.getShippingAddress())
                .build();

        for (CartItem cartItem : cart.getItems()) {
            OrderItem orderItem = OrderItem.builder()
                    .productId(cartItem.getProductId())
                    .productName(cartItem.getProductName())
                    .quantity(cartItem.getQuantity())
                    .price(cartItem.getPrice())
                    .subtotal(cartItem.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())))
                    .build();
            order.addItem(orderItem);
        }

        Order savedOrder = orderRepository.save(order);
        log.info("Order created with id: {}", savedOrder.getId());

        try {
            UUID paymentId = paymentGrpcClient.processPayment(
                    savedOrder.getId(),
                    userId,
                    savedOrder.getTotalAmount(),
                    checkoutRequest.getPaymentMethod()
            );
            savedOrder.setPaymentId(paymentId);
            savedOrder.setStatus(Order.OrderStatus.CONFIRMED);
            savedOrder = orderRepository.save(savedOrder);
            log.info("Payment processed successfully. Payment ID: {}", paymentId);
        } catch (Exception e) {
            log.error("Payment processing failed for order: {}", savedOrder.getId(), e);
            savedOrder.setStatus(Order.OrderStatus.CANCELLED);
            savedOrder = orderRepository.save(savedOrder);
            publishOrderEvent("ORDER_PAYMENT_FAILED", savedOrder);
            throw new RuntimeException("Payment processing failed: " + e.getMessage(), e);
        }

        cart.getItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);
        cartRepository.save(cart);

        publishOrderEvent("ORDER_CREATED", savedOrder);

        return OrderDTO.fromEntity(savedOrder);
    }

    @Override
    @Cacheable(value = "orders", key = "#orderId")
    @Transactional(readOnly = true)
    public OrderDTO getOrderById(UUID orderId) {
        log.info("Fetching order by id: {}", orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException("Order not found with id: " + orderId));
        return OrderDTO.fromEntity(order);
    }

    @Override
    @Cacheable(value = "userOrders", key = "#userId")
    @Transactional(readOnly = true)
    public List<OrderDTO> getOrdersByUserId(UUID userId) {
        log.info("Fetching orders for user: {}", userId);
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return orders.stream()
                .map(OrderDTO::fromEntity)
                .toList();
    }

    @Override
    @CacheEvict(value = {"orders", "userOrders"}, allEntries = true)
    public OrderDTO updateOrderStatus(UUID orderId, Order.OrderStatus status) {
        log.info("Updating order status. Order: {}, New Status: {}", orderId, status);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException("Order not found with id: " + orderId));

        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);

        publishOrderEvent("ORDER_STATUS_UPDATED", updatedOrder);

        return OrderDTO.fromEntity(updatedOrder);
    }

    @Override
    @CacheEvict(value = {"orders", "userOrders"}, allEntries = true)
    public OrderDTO cancelOrder(UUID orderId) {
        log.info("Cancelling order: {}", orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException("Order not found with id: " + orderId));

        if (order.getStatus() == Order.OrderStatus.SHIPPED || order.getStatus() == Order.OrderStatus.DELIVERED) {
            throw new IllegalStateException("Cannot cancel order that has been shipped or delivered");
        }

        order.setStatus(Order.OrderStatus.CANCELLED);
        Order cancelledOrder = orderRepository.save(order);

        publishOrderEvent("ORDER_CANCELLED", cancelledOrder);

        return OrderDTO.fromEntity(cancelledOrder);
    }

    private void publishOrderEvent(String eventType, Order order) {
        try {
            OrderEvent event = new OrderEvent(eventType, order.getId(), order.getUserId(), order.getStatus().name(), order.getTotalAmount());
            kafkaTemplate.send(ORDER_EVENTS_TOPIC, order.getId().toString(), event);
            log.info("Published event: {} for order: {}", eventType, order.getId());
        } catch (Exception e) {
            log.error("Failed to publish event: {} for order: {}", eventType, order.getId(), e);
        }
    }

    public record OrderEvent(String eventType, UUID orderId, UUID userId, String status, BigDecimal totalAmount) {}
}
