package com.urlshortener.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Data
@Configuration
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String baseUrl = "http://localhost:8080";
    private String frontendUrl = "http://localhost:5173";
    private Cors cors = new Cors();
    private Jwt jwt = new Jwt();
    private Redis redis = new Redis();
    private Privacy privacy = new Privacy();
    private RateLimit rateLimit = new RateLimit();

    @Data
    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:5173", "http://localhost:3000");
    }

    @Data
    public static class Jwt {
        private String secret;
        private long expirationMs = 86400000L;
        private long rememberMeExpirationMs = 604800000L;
    }

    @Data
    public static class Redis {
        private boolean enabled = false;
        private long ttlMinutes = 60L;
    }

    @Data
    public static class Privacy {
        private String visitorSalt = "clipo-privacy-salt-2026";
    }

    @Data
    public static class RateLimit {
        private boolean enabled = true;
        private int authRequestsPerMinute = 30;
        private int linkCreateRequestsPerMinute = 60;
    }
}
