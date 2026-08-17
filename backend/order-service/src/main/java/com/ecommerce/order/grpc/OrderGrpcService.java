package com.ecommerce.order.grpc;

import com.ecommerce.order.dto.OrderDTO;
import com.ecommerce.order.service.OrderService;
import io.grpc.stub.StreamObserver;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.server.service.GrpcService;

import java.util.List;
import java.util.UUID;

@GrpcService
@RequiredArgsConstructor
@Slf4j
public class OrderGrpcService extends OrderServiceGrpc.OrderServiceImplBase {

    private final OrderService orderService;

    @Override
    public void getOrderById(GetOrderByIdRequest request,
                             StreamObserver<OrderResponse> responseObserver) {
        log.info("gRPC request: GetOrderById({})", request.getOrderId());
        try {
            UUID orderId = UUID.fromString(request.getOrderId());
            OrderDTO order = orderService.getOrderById(orderId);
            OrderResponse response = mapToProtoResponse(order);
            responseObserver.onNext(response);
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("Error in gRPC GetOrderById", e);
            responseObserver.onError(io.grpc.Status.INTERNAL
                    .withDescription(e.getMessage())
                    .asRuntimeException());
        }
    }

    @Override
    public void getOrdersByUserId(GetOrdersByUserIdRequest request,
                                  StreamObserver<OrderListResponse> responseObserver) {
        log.info("gRPC request: GetOrdersByUserId({})", request.getUserId());
        try {
            UUID userId = UUID.fromString(request.getUserId());
            List<OrderDTO> orders = orderService.getOrdersByUserId(userId);

            OrderListResponse.Builder responseBuilder = OrderListResponse.newBuilder();
            for (OrderDTO order : orders) {
                responseBuilder.addOrders(mapToProtoResponse(order));
            }

            responseObserver.onNext(responseBuilder.build());
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("Error in gRPC GetOrdersByUserId", e);
            responseObserver.onError(io.grpc.Status.INTERNAL
                    .withDescription(e.getMessage())
                    .asRuntimeException());
        }
    }

    private OrderResponse mapToProtoResponse(OrderDTO order) {
        OrderResponse.Builder builder = OrderResponse.newBuilder()
                .setOrderId(order.getId().toString())
                .setUserId(order.getUserId().toString())
                .setTotalAmount(order.getTotalAmount().doubleValue())
                .setStatus(order.getStatus().name())
                .setShippingAddress(order.getShippingAddress());

        if (order.getPaymentId() != null) {
            builder.setPaymentId(order.getPaymentId().toString());
        }

        if (order.getCreatedAt() != null) {
            builder.setCreatedAt(order.getCreatedAt().toString());
        }

        if (order.getItems() != null) {
            for (OrderDTO.OrderItemDTO item : order.getItems()) {
                OrderItemProto itemProto = OrderItemProto.newBuilder()
                        .setItemId(item.getId() != null ? item.getId().toString() : "")
                        .setProductId(item.getProductId().toString())
                        .setProductName(item.getProductName())
                        .setQuantity(item.getQuantity())
                        .setPrice(item.getPrice().doubleValue())
                        .setSubtotal(item.getSubtotal().doubleValue())
                        .build();
                builder.addItems(itemProto);
            }
        }

        return builder.build();
    }
}
