package com.ecommerce.product.controller;

import com.ecommerce.product.entity.Wishlist;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.product.repository.WishlistRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/wishlists")
@RequiredArgsConstructor
@Tag(name = "Wishlist", description = "User wishlist management APIs")
@Slf4j
public class WishlistController {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;

    @PostMapping
    @Operation(summary = "Add to wishlist", description = "Adds a product to the user's wishlist")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Product added to wishlist"),
            @ApiResponse(responseCode = "400", description = "Invalid product ID"),
            @ApiResponse(responseCode = "409", description = "Product already in wishlist")
    })
    public ResponseEntity<Wishlist> addToWishlist(@RequestBody WishlistRequest request) {
        log.info("Adding product {} to wishlist for user {}", request.productId(), request.userId());

        if (!productRepository.existsById(request.productId())) {
            return ResponseEntity.badRequest().build();
        }

        if (wishlistRepository.existsByUserIdAndProductId(request.userId(), request.productId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        Wishlist wishlist = Wishlist.builder()
                .userId(request.userId())
                .productId(request.productId())
                .build();

        Wishlist saved = wishlistRepository.save(wishlist);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get user's wishlist", description = "Retrieves all wishlist items for a user")
    public ResponseEntity<List<Wishlist>> getUserWishlist(@PathVariable UUID userId) {
        List<Wishlist> wishlist = wishlistRepository.findByUserId(userId);
        return ResponseEntity.ok(wishlist);
    }

    @GetMapping("/user/{userId}/count")
    @Operation(summary = "Get wishlist count", description = "Returns the number of items in a user's wishlist")
    public ResponseEntity<Long> getWishlistCount(@PathVariable UUID userId) {
        long count = wishlistRepository.countByUserId(userId);
        return ResponseEntity.ok(count);
    }

    @GetMapping("/user/{userId}/product/{productId}/exists")
    @Operation(summary = "Check if product is in wishlist", description = "Checks if a specific product is in the user's wishlist")
    public ResponseEntity<Boolean> isInWishlist(@PathVariable UUID userId, @PathVariable UUID productId) {
        boolean exists = wishlistRepository.existsByUserIdAndProductId(userId, productId);
        return ResponseEntity.ok(exists);
    }

    @DeleteMapping("/user/{userId}/product/{productId}")
    @Operation(summary = "Remove from wishlist", description = "Removes a product from the user's wishlist")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Product removed from wishlist"),
            @ApiResponse(responseCode = "404", description = "Wishlist item not found")
    })
    public ResponseEntity<Void> removeFromWishlist(@PathVariable UUID userId, @PathVariable UUID productId) {
        log.info("Removing product {} from wishlist for user {}", productId, userId);

        if (!wishlistRepository.existsByUserIdAndProductId(userId, productId)) {
            return ResponseEntity.notFound().build();
        }

        wishlistRepository.deleteByUserIdAndProductId(userId, productId);
        return ResponseEntity.noContent().build();
    }

    public record WishlistRequest(UUID userId, UUID productId) {}
}
