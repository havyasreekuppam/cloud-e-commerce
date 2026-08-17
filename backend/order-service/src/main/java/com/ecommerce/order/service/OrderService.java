package com.ecommerce.order.service;

import com.ecommerce.order.dto.CheckoutRequest;
import com.ecommerce.order.dto.OrderDTO;
import com.ecommerce.order.entity.Order;

import java.util.List;
import java.util.UUID;

public interface OrderService {

    OrderDTO createOrder(UUID userId, CheckoutRequest checkoutRequest);

    OrderDTO getOrderById(UUID orderId);

    List<OrderDTO> getOrdersByUserId(UUID userId);

    OrderDTO updateOrderStatus(UUID orderId, Order.OrderStatus status);

    OrderDTO cancelOrder(UUID orderId);
}
