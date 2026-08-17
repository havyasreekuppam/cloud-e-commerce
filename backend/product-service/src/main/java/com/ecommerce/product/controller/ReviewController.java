package com.ecommerce.product.controller;

import com.ecommerce.product.dto.ReviewDTO;
import com.ecommerce.product.entity.Review;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.product.repository.ReviewRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
@Tag(name = "Review", description = "Product review management APIs")
@Slf4j
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;

    @PostMapping
    @Operation(summary = "Create a review", description = "Adds a new review for a product")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Review created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input or duplicate review")
    })
    @Transactional
    public ResponseEntity<ReviewDTO> createReview(@Valid @RequestBody ReviewDTO reviewDTO) {
        log.info("Creating review for product {} by user {}", reviewDTO.getProductId(), reviewDTO.getUserId());

        if (!productRepository.existsById(reviewDTO.getProductId())) {
            return ResponseEntity.badRequest().build();
        }

        if (reviewRepository.existsByProductIdAndUserId(reviewDTO.getProductId(), reviewDTO.getUserId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        Review review = Review.builder()
                .productId(reviewDTO.getProductId())
                .userId(reviewDTO.getUserId())
                .rating(reviewDTO.getRating())
                .comment(reviewDTO.getComment())
                .build();

        Review saved = reviewRepository.save(review);

        Double avgRating = reviewRepository.averageRatingByProductId(reviewDTO.getProductId());
        if (avgRating != null) {
            productRepository.updateRating(reviewDTO.getProductId(), Math.round(avgRating * 10.0) / 10.0);
        }

        ReviewDTO response = mapToDTO(saved);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "Get reviews by product", description = "Retrieves all reviews for a specific product")
    public ResponseEntity<Page<ReviewDTO>> getReviewsByProduct(
            @PathVariable UUID productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<ReviewDTO> reviews = reviewRepository.findByProductId(productId, pageable).map(this::mapToDTO);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/product/{productId}/average-rating")
    @Operation(summary = "Get average rating", description = "Gets the average rating for a product")
    public ResponseEntity<Double> getAverageRating(@PathVariable UUID productId) {
        Double avgRating = reviewRepository.averageRatingByProductId(productId);
        return ResponseEntity.ok(avgRating != null ? avgRating : 0.0);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a review", description = "Deletes a review by ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Review deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Review not found")
    })
    @Transactional
    public ResponseEntity<Void> deleteReview(@PathVariable UUID id) {
        return reviewRepository.findById(id)
                .map(review -> {
                    UUID productId = review.getProductId();
                    reviewRepository.delete(review);

                    Double avgRating = reviewRepository.averageRatingByProductId(productId);
                    if (avgRating != null) {
                        productRepository.updateRating(productId, Math.round(avgRating * 10.0) / 10.0);
                    } else {
                        productRepository.updateRating(productId, 0.0);
                    }

                    return ResponseEntity.noContent().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private ReviewDTO mapToDTO(Review review) {
        return ReviewDTO.builder()
                .id(review.getId())
                .productId(review.getProductId())
                .userId(review.getUserId())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
