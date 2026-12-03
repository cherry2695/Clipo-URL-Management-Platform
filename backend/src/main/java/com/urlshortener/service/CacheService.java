package com.urlshortener.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.urlshortener.config.AppProperties;
import com.urlshortener.entity.LinkStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CacheService {

    private static final String KEY_PREFIX = "clipo:link:";

    private final ObjectProvider<StringRedisTemplate> redisTemplateProvider;
    private final ObjectMapper objectMapper;
    private final AppProperties appProperties;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CachedLink {
        private Long id;
        private String shortCode;
        private String originalUrl;
        private LinkStatus status;
        private Instant expiresAt;
    }

    public Optional<CachedLink> getLink(String shortCode) {
        if (!appProperties.getRedis().isEnabled()) {
            return Optional.empty();
        }
        StringRedisTemplate redis = redisTemplateProvider.getIfAvailable();
        if (redis == null) {
            return Optional.empty();
        }
        try {
            String raw = redis.opsForValue().get(KEY_PREFIX + shortCode);
            if (raw == null || raw.isBlank()) {
                return Optional.empty();
            }
            return Optional.of(objectMapper.readValue(raw, CachedLink.class));
        } catch (Exception ex) {
            log.debug("Redis cache read skipped for {}: {}", shortCode, ex.getMessage());
            return Optional.empty();
        }
    }

    public void putLink(CachedLink cachedLink) {
        if (!appProperties.getRedis().isEnabled() || cachedLink == null) {
            return;
        }
        StringRedisTemplate redis = redisTemplateProvider.getIfAvailable();
        if (redis == null) {
            return;
        }
        try {
            String json = objectMapper.writeValueAsString(cachedLink);
            Duration ttl = Duration.ofMinutes(Math.max(1, appProperties.getRedis().getTtlMinutes()));
            redis.opsForValue().set(KEY_PREFIX + cachedLink.getShortCode(), json, ttl);
        } catch (Exception ex) {
            log.debug("Redis cache write skipped for {}: {}", cachedLink.getShortCode(), ex.getMessage());
        }
    }

    public void evictLink(String shortCode) {
        if (!appProperties.getRedis().isEnabled() || shortCode == null) {
            return;
        }
        StringRedisTemplate redis = redisTemplateProvider.getIfAvailable();
        if (redis == null) {
            return;
        }
        try {
            redis.delete(KEY_PREFIX + shortCode);
        } catch (Exception ex) {
            log.debug("Redis cache eviction skipped for {}: {}", shortCode, ex.getMessage());
        }
    }
}
