package com.ecommerce.product.grpc;

import com.ecommerce.product.dto.ProductDTO;
import com.ecommerce.product.service.ProductService;
import io.grpc.stub.StreamObserver;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.server.service.GrpcService;

import java.util.UUID;

@GrpcService
@RequiredArgsConstructor
@Slf4j
public class ProductGrpcService extends ProductServiceGrpc.ProductServiceImplBase {

    private final ProductService productService;

    @Override
    public void getProductById(GetProductByIdRequest request,
                               StreamObserver<ProductResponse> responseObserver) {
        log.info("gRPC: GetProductById called with id: {}", request.getProductId());

        try {
            UUID productId = UUID.fromString(request.getProductId());
            ProductDTO product = productService.getProductById(productId);

            ProductResponse response = ProductResponse.newBuilder()
                    .setId(product.getId().toString())
                    .setName(product.getName())
                    .setDescription(product.getDescription() != null ? product.getDescription() : "")
                    .setPrice(product.getPrice().doubleValue())
                    .setStock(product.getStock())
                    .setStatus(product.getStatus().name())
                    .setImageUrl(product.getImageUrl() != null ? product.getImageUrl() : "")
                    .setRating(product.getRating() != null ? product.getRating() : 0.0)
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("gRPC: Error fetching product by id: {}", request.getProductId(), e);
            responseObserver.onError(io.grpc.Status.NOT_FOUND
                    .withDescription("Product not found: " + request.getProductId())
                    .asRuntimeException());
        }
    }

    @Override
    public void checkStock(CheckStockRequest request,
                           StreamObserver<CheckStockResponse> responseObserver) {
        log.info("gRPC: CheckStock called for product: {}, quantity: {}",
                request.getProductId(), request.getRequiredQuantity());

        try {
            UUID productId = UUID.fromString(request.getProductId());
            boolean available = productService.checkStock(productId, request.getRequiredQuantity());

            CheckStockResponse response = CheckStockResponse.newBuilder()
                    .setAvailable(available)
                    .setProductId(request.getProductId())
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("gRPC: Error checking stock for product: {}", request.getProductId(), e);
            responseObserver.onError(io.grpc.Status.INTERNAL
                    .withDescription("Error checking stock: " + e.getMessage())
                    .asRuntimeException());
        }
    }

    @Override
    public void updateStock(UpdateStockRequest request,
                            StreamObserver<UpdateStockResponse> responseObserver) {
        log.info("gRPC: UpdateStock called for product: {}, quantity: {}",
                request.getProductId(), request.getQuantity());

        try {
            UUID productId = UUID.fromString(request.getProductId());
            productService.updateStock(productId, request.getQuantity());

            UpdateStockResponse response = UpdateStockResponse.newBuilder()
                    .setSuccess(true)
                    .setProductId(request.getProductId())
                    .setNewStock(request.getQuantity())
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("gRPC: Error updating stock for product: {}", request.getProductId(), e);
            responseObserver.onError(io.grpc.Status.INTERNAL
                    .withDescription("Error updating stock: " + e.getMessage())
                    .asRuntimeException());
        }
    }
}
