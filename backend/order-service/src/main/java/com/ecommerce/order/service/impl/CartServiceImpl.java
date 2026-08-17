package com.ecommerce.order.service.impl;

import com.ecommerce.order.dto.CartDTO;
import com.ecommerce.order.entity.Cart;
import com.ecommerce.order.entity.CartItem;
import com.ecommerce.order.repository.CartRepository;
import com.ecommerce.order.service.CartService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;

    @Override
    @Cacheable(value = "carts", key = "#userId")
    @Transactional(readOnly = true)
    public CartDTO getCart(UUID userId) {
        log.info("Fetching cart for user: {}", userId);
        Cart cart = getOrCreateCart(userId);
        return CartDTO.fromEntity(cart);
    }

    @Override
    @CacheEvict(value = "carts", key = "#userId")
    public CartDTO addToCart(UUID userId, UUID productId, String productName, Integer quantity, BigDecimal price) {
        log.info("Adding item to cart. User: {}, Product: {}, Quantity: {}", userId, productId, quantity);
        Cart cart = getOrCreateCart(userId);

        CartItem existingItem = cart.getItems().stream()
                .filter(item -> item.getProductId().equals(productId))
                .findFirst()
                .orElse(null);

        if (existingItem != null) {
            existingItem.setQuantity(existingItem.getQuantity() + quantity);
            existingItem.setPrice(price);
        } else {
            CartItem newItem = CartItem.builder()
                    .productId(productId)
                    .productName(productName)
                    .quantity(quantity)
                    .price(price)
                    .build();
            cart.addItem(newItem);
        }

        cart.recalculateTotal();
        Cart savedCart = cartRepository.save(cart);
        log.info("Item added to cart successfully. Cart total: {}", savedCart.getTotalAmount());

        return CartDTO.fromEntity(savedCart);
    }

    @Override
    @CacheEvict(value = "carts", key = "#userId")
    public CartDTO updateCartItem(UUID userId, UUID itemId, Integer quantity) {
        log.info("Updating cart item. User: {}, Item: {}, New Quantity: {}", userId, itemId, quantity);
        Cart cart = getOrCreateCart(userId);

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Cart item not found with id: " + itemId));

        if (quantity <= 0) {
            cart.removeItem(item);
        } else {
            item.setQuantity(quantity);
        }

        cart.recalculateTotal();
        Cart savedCart = cartRepository.save(cart);
        log.info("Cart item updated. Cart total: {}", savedCart.getTotalAmount());

        return CartDTO.fromEntity(savedCart);
    }

    @Override
    @CacheEvict(value = "carts", key = "#userId")
    public CartDTO removeFromCart(UUID userId, UUID itemId) {
        log.info("Removing item from cart. User: {}, Item: {}", userId, itemId);
        Cart cart = getOrCreateCart(userId);

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Cart item not found with id: " + itemId));

        cart.removeItem(item);
        cart.recalculateTotal();
        Cart savedCart = cartRepository.save(cart);
        log.info("Item removed from cart. Cart total: {}", savedCart.getTotalAmount());

        return CartDTO.fromEntity(savedCart);
    }

    @Override
    @CacheEvict(value = "carts", key = "#userId")
    public void clearCart(UUID userId) {
        log.info("Clearing cart for user: {}", userId);
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);
        cartRepository.save(cart);
        log.info("Cart cleared for user: {}", userId);
    }

    private Cart getOrCreateCart(UUID userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Cart newCart = Cart.builder()
                            .userId(userId)
                            .totalAmount(BigDecimal.ZERO)
                            .build();
                    return cartRepository.save(newCart);
                });
    }
}
