package com.ecommerce.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class RateLimitFilter extends AbstractGatewayFilterFactory<RateLimitFilter.Config> {

    private static final Logger log = LoggerFactory.getLogger(RateLimitFilter.class);

    private final ConcurrentHashMap<String, TokenBucket> buckets = new ConcurrentHashMap<>();

    public RateLimitFilter() {
        super(Config.class);
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            String clientIp = extractClientIp(exchange.getRequest().getRemoteAddress());
            TokenBucket bucket = buckets.computeIfAbsent(clientIp,
                    k -> new TokenBucket(config.getMaxRequests(), config.getRefillRatePerSecond()));

            if (bucket.tryConsume()) {
                log.debug("Rate limit check passed for IP: {}", clientIp);
                return chain.filter(exchange);
            } else {
                log.warn("Rate limit exceeded for IP: {}", clientIp);
                return onRateLimitExceeded(exchange.getResponse());
            }
        };
    }

    private String extractClientIp(InetSocketAddress remoteAddress) {
        if (remoteAddress == null) {
            return "unknown";
        }
        InetAddress address = remoteAddress.getAddress();
        return address != null ? address.getHostAddress() : "unknown";
    }

    private Mono<Void> onRateLimitExceeded(ServerHttpResponse response) {
        response.setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        response.getHeaders().add("Retry-After", "60");
        String body = "{\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded. Please try again later.\",\"status\":429}";
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    public static class Config {
        private int maxRequests = 100;
        private double refillRatePerSecond = 100.0 / 60.0; // 100 requests per minute

        public int getMaxRequests() {
            return maxRequests;
        }

        public void setMaxRequests(int maxRequests) {
            this.maxRequests = maxRequests;
        }

        public double getRefillRatePerSecond() {
            return refillRatePerSecond;
        }

        public void setRefillRatePerSecond(double refillRatePerSecond) {
            this.refillRatePerSecond = refillRatePerSecond;
        }
    }

    /**
     * Token bucket implementation for rate limiting.
     * Thread-safe using atomic operations.
     */
    private static class TokenBucket {
        private final int maxTokens;
        private final double refillRatePerSecond;
        private final AtomicLong availableTokens;
        private volatile long lastRefillTimestamp;

        public TokenBucket(int maxTokens, double refillRatePerSecond) {
            this.maxTokens = maxTokens;
            this.refillRatePerSecond = refillRatePerSecond;
            this.availableTokens = new AtomicLong(maxTokens);
            this.lastRefillTimestamp = System.nanoTime();
        }

        public synchronized boolean tryConsume() {
            refill();
            long currentTokens = availableTokens.get();
            if (currentTokens > 0) {
                availableTokens.decrementAndGet();
                return true;
            }
            return false;
        }

        private void refill() {
            long now = System.nanoTime();
            long elapsedNanos = now - lastRefillTimestamp;
            double elapsedSeconds = elapsedNanos / 1_000_000_000.0;
            long tokensToAdd = (long) (elapsedSeconds * refillRatePerSecond);

            if (tokensToAdd > 0) {
                long newTokens = Math.min(maxTokens, availableTokens.get() + tokensToAdd);
                availableTokens.set(newTokens);
                lastRefillTimestamp = now;
            }
        }
    }
}
