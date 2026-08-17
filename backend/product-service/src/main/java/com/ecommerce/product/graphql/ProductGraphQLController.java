package com.ecommerce.product.graphql;

import com.ecommerce.product.dto.ProductDTO;
import com.ecommerce.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.List;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
@Slf4j
public class ProductGraphQLController {

    private final ProductService productService;

    @QueryMapping
    public ProductDTO getProductById(@Argument String id) {
        log.debug("GraphQL: fetching product by id: {}", id);
        return productService.getProductById(UUID.fromString(id));
    }

    @QueryMapping
    public List<ProductDTO> getAllProducts(@Argument Integer page, @Argument Integer size) {
        log.debug("GraphQL: fetching all products, page: {}, size: {}", page, size);
        int pageNum = page != null ? page : 0;
        int pageSize = size != null ? size : 20;
        Pageable pageable = PageRequest.of(pageNum, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<ProductDTO> productPage = productService.getAllProducts(pageable);
        return productPage.getContent();
    }

    @QueryMapping
    public List<ProductDTO> searchProducts(@Argument String keyword, @Argument Integer page, @Argument Integer size) {
        log.debug("GraphQL: searching products with keyword: {}", keyword);
        int pageNum = page != null ? page : 0;
        int pageSize = size != null ? size : 20;
        Pageable pageable = PageRequest.of(pageNum, pageSize);
        Page<ProductDTO> productPage = productService.searchProducts(keyword, pageable);
        return productPage.getContent();
    }
}
