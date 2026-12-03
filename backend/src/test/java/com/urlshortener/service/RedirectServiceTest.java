package com.urlshortener.service;

import com.urlshortener.config.AppProperties;
import com.urlshortener.entity.ClickEvent;
import com.urlshortener.entity.LinkStatus;
import com.urlshortener.entity.Url;
import com.urlshortener.repository.ClickEventRepository;
import com.urlshortener.repository.UrlRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RedirectServiceTest {

    @Mock private UrlRepository urlRepository;
    @Mock private ClickEventRepository clickEventRepository;
    @Mock private CacheService cacheService;
    @Mock private HttpServletRequest request;

    private AppProperties appProperties;
    private RedirectService redirectService;

    @BeforeEach
    void setUp() {
        appProperties = new AppProperties();
        redirectService = new RedirectService(urlRepository, clickEventRepository, cacheService, appProperties);
    }

    @Test
    void returnsExpiredForPastExpiration() {
        Url expiredUrl = Url.builder()
                .id(1L)
                .shortCode("exp123")
                .originalUrl("https://example.com")
                .status(LinkStatus.ACTIVE)
                .expiresAt(Instant.now().minus(1, ChronoUnit.HOURS))
                .build();

        when(cacheService.getLink("exp123")).thenReturn(Optional.empty());
        when(urlRepository.findByShortCode("exp123")).thenReturn(Optional.of(expiredUrl));

        RedirectService.RedirectResolution res = redirectService.resolveAndTrack("exp123", request);
        assertThat(res.outcome()).isEqualTo(RedirectService.RedirectOutcomeType.EXPIRED);
        verify(clickEventRepository, never()).save(any());
    }

    @Test
    void resolvesActiveLinkAndRecordsClickEvent() {
        Url activeUrl = Url.builder()
                .id(2L)
                .shortCode("ok999")
                .originalUrl("https://example.org/docs")
                .status(LinkStatus.ACTIVE)
                .build();

        when(cacheService.getLink("ok999")).thenReturn(Optional.empty());
        when(urlRepository.findByShortCode("ok999")).thenReturn(Optional.of(activeUrl));
        when(urlRepository.getReferenceById(2L)).thenReturn(activeUrl);
        when(request.getHeader("User-Agent")).thenReturn("Mozilla/5.0 (Windows NT 10.0) Chrome/125.0");
        when(request.getRemoteAddr()).thenReturn("192.0.2.10");

        RedirectService.RedirectResolution res = redirectService.resolveAndTrack("ok999", request);
        assertThat(res.outcome()).isEqualTo(RedirectService.RedirectOutcomeType.SUCCESS);
        assertThat(res.destinationUrl()).isEqualTo("https://example.org/docs");
        verify(clickEventRepository).save(any(ClickEvent.class));
        verify(urlRepository).incrementClickStats(eq(2L), any(Instant.class));
    }
}
