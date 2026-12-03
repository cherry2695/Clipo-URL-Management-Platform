package com.urlshortener.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.urlshortener.config.AppProperties;
import com.urlshortener.dto.response.ApiResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@RequiredArgsConstructor
public class RateLimitingFilter extends OncePerRequestFilter {

    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        if (!appProperties.getRateLimit().isEnabled()) {
            filterChain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI();
        String method = request.getMethod();
        int limit = -1;
        String bucket = null;

        if ("POST".equalsIgnoreCase(method) && path.startsWith("/api/v1/auth/")) {
            limit = appProperties.getRateLimit().getAuthRequestsPerMinute();
            bucket = "auth";
        } else if ("POST".equalsIgnoreCase(method) && "/api/v1/links".equals(path)) {
            limit = appProperties.getRateLimit().getLinkCreateRequestsPerMinute();
            bucket = "link-create";
        }

        if (limit > 0 && bucket != null) {
            String key = bucket + ":" + resolveClientIp(request);
            if (isLimitExceeded(key, limit)) {
                response.setStatus(429);
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                objectMapper.writeValue(
                        response.getOutputStream(),
                        ApiResponse.error("Too many requests. Please wait a moment before trying again.")
                );
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private boolean isLimitExceeded(String key, int limit) {
        long nowMinute = Instant.now().getEpochSecond() / 60;
        WindowCounter counter = counters.compute(key, (k, existing) -> {
            if (existing == null || existing.windowMinute != nowMinute) {
                return new WindowCounter(nowMinute, new AtomicInteger(1));
            }
            existing.count.incrementAndGet();
            return existing;
        });
        if (counters.size() > 5000) {
            counters.entrySet().removeIf(e -> e.getValue().windowMinute < nowMinute);
        }
        return counter.count.get() > limit;
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private record WindowCounter(long windowMinute, AtomicInteger count) {}
}
