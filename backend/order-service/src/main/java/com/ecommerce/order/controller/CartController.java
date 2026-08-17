package com.ecommerce.order.controller;

import com.ecommerce.order.dto.CartDTO;
import com.ecommerce.order.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
@Tag(name = "Cart", description = "Shopping cart management APIs")
public class CartController {

    private final CartService cartService;

    @GetMapping("/{userId}")
    @Operation(summary = "Get cart", description = "Retrieves the shopping cart for a specific user")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Cart retrieved successfully")
    })
    public ResponseEntity<CartDTO> getCart(
            @Parameter(description = "User ID") @PathVariable UUID userId) {
        CartDTO cart = cartService.getCart(userId);
        return ResponseEntity.ok(cart);
    }

    @PostMapping("/{userId}/items")
    @Operation(summary = "Add item to cart", description = "Adds a product to the user's shopping cart")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Item added to cart successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request")
    })
    public ResponseEntity<CartDTO> addToCart(
            @Parameter(description = "User ID") @PathVariable UUID userId,
            @RequestParam UUID productId,
            @RequestParam String productName,
            @RequestParam Integer quantity,
            @RequestParam BigDecimal price) {
        CartDTO cart = cartService.addToCart(userId, productId, productName, quantity, price);
        return ResponseEntity.status(HttpStatus.CREATED).body(cart);
    }

    @PutMapping("/{userId}/items/{itemId}")
    @Operation(summary = "Update cart item", description = "Updates the quantity of an item in the cart")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Cart item updated successfully"),
            @ApiResponse(responseCode = "404", description = "Cart item not found")
    })
    public ResponseEntity<CartDTO> updateCartItem(
            @Parameter(description = "User ID") @PathVariable UUID userId,
            @Parameter(description = "Cart item ID") @PathVariable UUID itemId,
            @RequestParam Integer quantity) {
        CartDTO cart = cartService.updateCartItem(userId, itemId, quantity);
        return ResponseEntity.ok(cart);
    }

    @DeleteMapping("/{userId}/items/{itemId}")
    @Operation(summary = "Remove item from cart", description = "Removes a specific item from the cart")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Item removed from cart successfully"),
            @ApiResponse(responseCode = "404", description = "Cart item not found")
    })
    public ResponseEntity<CartDTO> removeFromCart(
            @Parameter(description = "User ID") @PathVariable UUID userId,
            @Parameter(description = "Cart item ID") @PathVariable UUID itemId) {
        CartDTO cart = cartService.removeFromCart(userId, itemId);
        return ResponseEntity.ok(cart);
    }

    @DeleteMapping("/{userId}")
    @Operation(summary = "Clear cart", description = "Removes all items from the user's cart")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Cart cleared successfully")
    })
    public ResponseEntity<Void> clearCart(
            @Parameter(description = "User ID") @PathVariable UUID userId) {
        cartService.clearCart(userId);
        return ResponseEntity.noContent().build();
    }
}
