package com.urlshortener.service;

import com.urlshortener.config.AppProperties;
import com.urlshortener.entity.ClickEvent;
import com.urlshortener.entity.LinkStatus;
import com.urlshortener.entity.Url;
import com.urlshortener.repository.ClickEventRepository;
import com.urlshortener.repository.UrlRepository;
import com.urlshortener.util.PrivacyHashUtil;
import com.urlshortener.util.UserAgentParser;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RedirectService {

    private final UrlRepository urlRepository;
    private final ClickEventRepository clickEventRepository;
    private final CacheService cacheService;
    private final AppProperties appProperties;

    public enum RedirectOutcomeType {
        SUCCESS,
        NOT_FOUND,
        DISABLED,
        EXPIRED,
        INVALID_DESTINATION
    }

    public record RedirectResolution(
            RedirectOutcomeType outcome,
            String destinationUrl,
            String shortCode
    ) {}

    @Transactional
    public RedirectResolution resolveAndTrack(String shortCode, HttpServletRequest request) {
        if (shortCode == null || shortCode.isBlank()) {
            return new RedirectResolution(RedirectOutcomeType.NOT_FOUND, null, shortCode);
        }

        Optional<CacheService.CachedLink> cachedOpt = cacheService.getLink(shortCode);
        Long urlId;
        String originalUrl;
        LinkStatus status;
        Instant expiresAt;

        if (cachedOpt.isPresent()) {
            CacheService.CachedLink cached = cachedOpt.get();
            urlId = cached.getId();
            originalUrl = cached.getOriginalUrl();
            status = cached.getStatus();
            expiresAt = cached.getExpiresAt();
        } else {
            Optional<Url> urlOpt = urlRepository.findByShortCode(shortCode);
            if (urlOpt.isEmpty()) {
                return new RedirectResolution(RedirectOutcomeType.NOT_FOUND, null, shortCode);
            }
            Url url = urlOpt.get();
            urlId = url.getId();
            originalUrl = url.getOriginalUrl();
            status = url.getStatus();
            expiresAt = url.getExpiresAt();
            cacheService.putLink(new CacheService.CachedLink(urlId, shortCode, originalUrl, status, expiresAt));
        }

        if (status != LinkStatus.ACTIVE) {
            return new RedirectResolution(RedirectOutcomeType.DISABLED, null, shortCode);
        }

        if (expiresAt != null && expiresAt.isBefore(Instant.now())) {
            return new RedirectResolution(RedirectOutcomeType.EXPIRED, null, shortCode);
        }

        if (!isSafeRedirectTarget(originalUrl)) {
            return new RedirectResolution(RedirectOutcomeType.INVALID_DESTINATION, null, shortCode);
        }

        recordClick(urlId, request);
        return new RedirectResolution(RedirectOutcomeType.SUCCESS, originalUrl, shortCode);
    }

    private void recordClick(Long urlId, HttpServletRequest request) {
        Instant now = Instant.now();
        Url urlRef = urlRepository.getReferenceById(urlId);
        UserAgentParser.ClientMetadata metadata = UserAgentParser.extract(request);

        String ip = resolveClientIp(request);
        String ua = request.getHeader("User-Agent") != null ? request.getHeader("User-Agent") : "";
        String visitorHash = PrivacyHashUtil.sha256Hex(
                appProperties.getPrivacy().getVisitorSalt() + "|" + ip + "|" + ua
        );

        ClickEvent event = ClickEvent.builder()
                .url(urlRef)
                .clickedAt(now)
                .visitorHash(visitorHash)
                .deviceType(metadata.deviceType())
                .browser(metadata.browser())
                .os(metadata.os())
                .country(metadata.country())
                .referrer(metadata.referrer())
                .build();

        clickEventRepository.save(event);
        urlRepository.incrementClickStats(urlId, now);
    }

    private boolean isSafeRedirectTarget(String url) {
        try {
            URI uri = new URI(url);
            String scheme = uri.getScheme();
            return scheme != null && ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))
                    && uri.getHost() != null && !uri.getHost().isBlank();
        } catch (Exception e) {
            return false;
        }
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim().toLowerCase(Locale.ROOT);
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
