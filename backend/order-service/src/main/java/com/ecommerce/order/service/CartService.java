package com.ecommerce.order.service;

import com.ecommerce.order.dto.CartDTO;

import java.math.BigDecimal;
import java.util.UUID;

public interface CartService {

    CartDTO getCart(UUID userId);

    CartDTO addToCart(UUID userId, UUID productId, String productName, Integer quantity, BigDecimal price);

    CartDTO updateCartItem(UUID userId, UUID itemId, Integer quantity);

    CartDTO removeFromCart(UUID userId, UUID itemId);

    void clearCart(UUID userId);
}
