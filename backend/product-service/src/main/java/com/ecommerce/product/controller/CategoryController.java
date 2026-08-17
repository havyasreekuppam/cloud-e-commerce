package com.ecommerce.product.controller;

import com.ecommerce.product.entity.Category;
import com.ecommerce.product.repository.CategoryRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
@Tag(name = "Category", description = "Category management APIs")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    @PostMapping
    @Operation(summary = "Create a new category", description = "Creates a new product category")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Category created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input or category already exists")
    })
    public ResponseEntity<Category> createCategory(@Valid @RequestBody CategoryRequest request) {
        if (categoryRepository.existsByName(request.name())) {
            return ResponseEntity.badRequest().build();
        }

        Category category = Category.builder()
                .name(request.name())
                .description(request.description())
                .imageUrl(request.imageUrl())
                .build();

        if (request.parentCategoryId() != null) {
            Category parent = categoryRepository.findById(request.parentCategoryId())
                    .orElseThrow(() -> new IllegalArgumentException("Parent category not found"));
            category.setParentCategory(parent);
        }

        Category saved = categoryRepository.save(category);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    @Operation(summary = "Get all categories", description = "Retrieves all categories")
    public ResponseEntity<List<Category>> getAllCategories() {
        List<Category> categories = categoryRepository.findAll();
        return ResponseEntity.ok(categories);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get category by ID", description = "Retrieves a category by its ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Category found"),
            @ApiResponse(responseCode = "404", description = "Category not found")
    })
    public ResponseEntity<Category> getCategoryById(@PathVariable UUID id) {
        return categoryRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/root")
    @Operation(summary = "Get root categories", description = "Retrieves categories with no parent")
    public ResponseEntity<List<Category>> getRootCategories() {
        List<Category> roots = categoryRepository.findRootCategories();
        return ResponseEntity.ok(roots);
    }

    @GetMapping("/{id}/subcategories")
    @Operation(summary = "Get subcategories", description = "Retrieves subcategories of a given category")
    public ResponseEntity<List<Category>> getSubcategories(@PathVariable UUID id) {
        List<Category> subcategories = categoryRepository.findByParentCategoryId(id);
        return ResponseEntity.ok(subcategories);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a category", description = "Updates an existing category")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Category updated successfully"),
            @ApiResponse(responseCode = "404", description = "Category not found")
    })
    public ResponseEntity<Category> updateCategory(@PathVariable UUID id, @Valid @RequestBody CategoryRequest request) {
        return categoryRepository.findById(id)
                .map(category -> {
                    category.setName(request.name());
                    category.setDescription(request.description());
                    category.setImageUrl(request.imageUrl());
                    if (request.parentCategoryId() != null) {
                        Category parent = categoryRepository.findById(request.parentCategoryId())
                                .orElseThrow(() -> new IllegalArgumentException("Parent category not found"));
                        category.setParentCategory(parent);
                    } else {
                        category.setParentCategory(null);
                    }
                    Category updated = categoryRepository.save(category);
                    return ResponseEntity.ok(updated);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a category", description = "Deletes a category by ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Category deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Category not found")
    })
    public ResponseEntity<Void> deleteCategory(@PathVariable UUID id) {
        if (!categoryRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        categoryRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    public record CategoryRequest(
            @NotBlank(message = "Category name is required") String name,
            String description,
            String imageUrl,
            UUID parentCategoryId
    ) {}
}
