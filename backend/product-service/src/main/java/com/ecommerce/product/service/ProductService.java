package com.ecommerce.product.service;

import com.ecommerce.product.dto.ProductDTO;
import com.ecommerce.product.dto.ProductFilterRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface ProductService {

    ProductDTO createProduct(ProductDTO productDTO);

    ProductDTO updateProduct(UUID id, ProductDTO productDTO);

    void deleteProduct(UUID id);

    ProductDTO getProductById(UUID id);

    Page<ProductDTO> getAllProducts(Pageable pageable);

    Page<ProductDTO> searchProducts(String keyword, Pageable pageable);

    Page<ProductDTO> filterProducts(ProductFilterRequest filterRequest);

    void updateStock(UUID productId, Integer quantity);

    boolean checkStock(UUID productId, Integer requiredQuantity);
}
