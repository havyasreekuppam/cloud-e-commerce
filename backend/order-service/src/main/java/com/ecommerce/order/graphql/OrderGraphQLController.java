package com.ecommerce.order.graphql;

import com.ecommerce.order.dto.OrderDTO;
import com.ecommerce.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.List;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
@Slf4j
public class OrderGraphQLController {

    private final OrderService orderService;

    @QueryMapping
    public OrderDTO getOrderById(@Argument UUID orderId) {
        log.info("GraphQL query: getOrderById({})", orderId);
        return orderService.getOrderById(orderId);
    }

    @QueryMapping
    public List<OrderDTO> getOrdersByUserId(@Argument UUID userId) {
        log.info("GraphQL query: getOrdersByUserId({})", userId);
        return orderService.getOrdersByUserId(userId);
    }
}
