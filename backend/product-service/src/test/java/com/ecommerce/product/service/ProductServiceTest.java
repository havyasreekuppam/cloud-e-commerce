package com.ecommerce.product.service;

import com.ecommerce.product.dto.ProductDTO;
import com.ecommerce.product.entity.Category;
import com.ecommerce.product.entity.Product;
import com.ecommerce.product.exception.ProductNotFoundException;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.product.repository.ReviewRepository;
import com.ecommerce.product.service.impl.ProductServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ReviewRepository reviewRepository;

    @InjectMocks
    private ProductServiceImpl productService;

    private Product product;
    private ProductDTO productDTO;
    private Category category;
    private UUID productId;
    private UUID categoryId;

    @BeforeEach
    void setUp() {
        productId = UUID.randomUUID();
        categoryId = UUID.randomUUID();

        category = Category.builder()
                .id(categoryId)
                .name("Electronics")
                .description("Electronic devices")
                .build();

        product = Product.builder()
                .id(productId)
                .name("Test Product")
                .description("A test product description")
                .price(new BigDecimal("99.99"))
                .stock(100)
                .category(category)
                .imageUrl("http://example.com/image.jpg")
                .rating(4.5)
                .status(Product.ProductStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        productDTO = ProductDTO.builder()
                .name("Test Product")
                .description("A test product description")
                .price(new BigDecimal("99.99"))
                .stock(100)
                .categoryId(categoryId)
                .imageUrl("http://example.com/image.jpg")
                .status(Product.ProductStatus.ACTIVE)
                .build();
    }

    @Test
    @DisplayName("Should create a product successfully")
    void createProduct_Success() {
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductDTO result = productService.createProduct(productDTO);

        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo("Test Product");
        assertThat(result.getPrice()).isEqualByComparingTo(new BigDecimal("99.99"));
        assertThat(result.getStock()).isEqualTo(100);
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    @DisplayName("Should get product by ID successfully")
    void getProductById_Success() {
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(reviewRepository.averageRatingByProductId(productId)).thenReturn(4.5);

        ProductDTO result = productService.getProductById(productId);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(productId);
        assertThat(result.getName()).isEqualTo("Test Product");
        assertThat(result.getRating()).isEqualTo(4.5);
        verify(productRepository, times(1)).findById(productId);
    }

    @Test
    @DisplayName("Should throw exception when product not found")
    void getProductById_NotFound() {
        UUID nonExistentId = UUID.randomUUID();
        when(productRepository.findById(nonExistentId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.getProductById(nonExistentId))
                .isInstanceOf(ProductNotFoundException.class)
                .hasMessageContaining("Product not found");
    }

    @Test
    @DisplayName("Should update product successfully")
    void updateProduct_Success() {
        ProductDTO updateDTO = ProductDTO.builder()
                .name("Updated Product")
                .description("Updated description")
                .price(new BigDecimal("149.99"))
                .stock(50)
                .categoryId(categoryId)
                .imageUrl("http://example.com/new-image.jpg")
                .status(Product.ProductStatus.ACTIVE)
                .build();

        Product updatedProduct = Product.builder()
                .id(productId)
                .name("Updated Product")
                .description("Updated description")
                .price(new BigDecimal("149.99"))
                .stock(50)
                .category(category)
                .imageUrl("http://example.com/new-image.jpg")
                .status(Product.ProductStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(categoryRepository.findById(categoryId)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenReturn(updatedProduct);

        ProductDTO result = productService.updateProduct(productId, updateDTO);

        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo("Updated Product");
        assertThat(result.getPrice()).isEqualByComparingTo(new BigDecimal("149.99"));
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    @DisplayName("Should delete product successfully")
    void deleteProduct_Success() {
        when(productRepository.existsById(productId)).thenReturn(true);
        doNothing().when(productRepository).deleteById(productId);

        productService.deleteProduct(productId);

        verify(productRepository, times(1)).deleteById(productId);
    }

    @Test
    @DisplayName("Should throw exception when deleting non-existent product")
    void deleteProduct_NotFound() {
        UUID nonExistentId = UUID.randomUUID();
        when(productRepository.existsById(nonExistentId)).thenReturn(false);

        assertThatThrownBy(() -> productService.deleteProduct(nonExistentId))
                .isInstanceOf(ProductNotFoundException.class)
                .hasMessageContaining("Product not found");
    }

    @Test
    @DisplayName("Should get all products with pagination")
    void getAllProducts_Success() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Product> productPage = new PageImpl<>(List.of(product), pageable, 1);

        when(productRepository.findAll(pageable)).thenReturn(productPage);

        Page<ProductDTO> result = productService.getAllProducts(pageable);

        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getName()).isEqualTo("Test Product");
    }

    @Test
    @DisplayName("Should search products by keyword")
    void searchProducts_Success() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Product> productPage = new PageImpl<>(List.of(product), pageable, 1);

        when(productRepository.searchByKeyword("Test", pageable)).thenReturn(productPage);

        Page<ProductDTO> result = productService.searchProducts("Test", pageable);

        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(1);
    }

    @Test
    @DisplayName("Should update stock successfully")
    void updateStock_Success() {
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        productService.updateStock(productId, 50);

        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    @DisplayName("Should set status to OUT_OF_STOCK when stock is zero")
    void updateStock_OutOfStock() {
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product p = invocation.getArgument(0);
            assertThat(p.getStatus()).isEqualTo(Product.ProductStatus.OUT_OF_STOCK);
            return p;
        });

        productService.updateStock(productId, 0);

        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    @DisplayName("Should check stock availability - sufficient stock")
    void checkStock_Available() {
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));

        boolean result = productService.checkStock(productId, 50);

        assertThat(result).isTrue();
    }

    @Test
    @DisplayName("Should check stock availability - insufficient stock")
    void checkStock_NotAvailable() {
        when(productRepository.findById(productId)).thenReturn(Optional.of(product));

        boolean result = productService.checkStock(productId, 200);

        assertThat(result).isFalse();
    }
}
