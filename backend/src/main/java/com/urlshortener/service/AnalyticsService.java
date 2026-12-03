package com.urlshortener.service;

import com.urlshortener.dto.response.*;
import com.urlshortener.entity.ClickEvent;
import com.urlshortener.entity.LinkStatus;
import com.urlshortener.entity.Url;
import com.urlshortener.exception.BadRequestException;
import com.urlshortener.mapper.EntityMapper;
import com.urlshortener.repository.ClickEventRepository;
import com.urlshortener.repository.UrlRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private static final DateTimeFormatter DAY_FORMATTER = DateTimeFormatter.ofPattern("MMM dd");
    private static final DateTimeFormatter HOUR_FORMATTER = DateTimeFormatter.ofPattern("HH:00");
    private static final DateTimeFormatter MONTH_FORMATTER = DateTimeFormatter.ofPattern("MMM yyyy");

    private final UrlRepository urlRepository;
    private final ClickEventRepository clickEventRepository;
    private final LinkService linkService;
    private final EntityMapper mapper;

    public record DateRange(Instant start, Instant end, boolean hourly) {}

    @Transactional(readOnly = true)
    public DashboardAnalyticsResponse getDashboardAnalytics(
            Long userId,
            String range,
            String startDate,
            String endDate
    ) {
        DateRange dateRange = resolveDateRange(range != null ? range : "30d", startDate, endDate);
        Instant now = Instant.now();
        Instant startOfToday = LocalDate.now(ZoneOffset.UTC).atStartOfDay().toInstant(ZoneOffset.UTC);

        long totalLinks = urlRepository.countByUserId(userId);
        long totalClicks = urlRepository.sumClicksByUserId(userId);
        long activeLinks = urlRepository.countByUserIdAndStatus(userId, LinkStatus.ACTIVE);
        long clicksToday = clickEventRepository.countUserClicksSince(userId, startOfToday);

        List<ClickEvent> rangeEvents = clickEventRepository.findUserClicksBetween(userId, dateRange.start(), dateRange.end());
        Instant sixMonthsAgo = ZonedDateTime.now(ZoneOffset.UTC).minusMonths(5).withDayOfMonth(1)
                .truncatedTo(ChronoUnit.DAYS).toInstant();
        List<ClickEvent> monthlyEvents = clickEventRepository.findUserClicksBetween(userId, sixMonthsAgo, now);

        List<LinkResponse> topLinks = urlRepository.findTopLinksByUserId(userId, PageRequest.of(0, 5))
                .stream().map(mapper::toLinkResponse).toList();
        List<LinkResponse> recentLinks = urlRepository.findRecentLinksByUserId(userId, PageRequest.of(0, 5))
                .stream().map(mapper::toLinkResponse).toList();

        return DashboardAnalyticsResponse.builder()
                .totalLinks(totalLinks)
                .totalClicks(totalClicks)
                .activeLinks(activeLinks)
                .clicksToday(clicksToday)
                .clicksOverTime(buildTimeSeries(rangeEvents, dateRange))
                .monthlyTraffic(buildMonthlySeries(monthlyEvents, 6))
                .deviceDistribution(buildDistribution(rangeEvents, ClickEvent::getDeviceType))
                .countryDistribution(buildDistribution(rangeEvents, ClickEvent::getCountry))
                .referrerDistribution(buildDistribution(rangeEvents, ClickEvent::getReferrer))
                .topLinks(topLinks)
                .recentLinks(recentLinks)
                .build();
    }

    @Transactional(readOnly = true)
    public LinkAnalyticsResponse getLinkAnalytics(
            Long userId,
            Long linkId,
            String range,
            String startDate,
            String endDate
    ) {
        Url url = linkService.findOwnedLink(userId, linkId);
        DateRange dateRange = resolveDateRange(range != null ? range : "30d", startDate, endDate);

        Instant startOfToday = LocalDate.now(ZoneOffset.UTC).atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant weekAgo = Instant.now().minus(7, ChronoUnit.DAYS);
        Instant monthAgo = Instant.now().minus(30, ChronoUnit.DAYS);

        List<ClickEvent> events = clickEventRepository.findUrlClicksBetween(linkId, dateRange.start(), dateRange.end());

        return LinkAnalyticsResponse.builder()
                .link(mapper.toLinkResponse(url))
                .totalClicks(url.getClickCount())
                .estimatedUniqueVisitors(clickEventRepository.countDistinctVisitorsByUrlId(linkId))
                .clicksToday(clickEventRepository.countUrlClicksSince(linkId, startOfToday))
                .clicksThisWeek(clickEventRepository.countUrlClicksSince(linkId, weekAgo))
                .clicksThisMonth(clickEventRepository.countUrlClicksSince(linkId, monthAgo))
                .clicksOverTime(buildTimeSeries(events, dateRange))
                .deviceDistribution(buildDistribution(events, ClickEvent::getDeviceType))
                .browserDistribution(buildDistribution(events, ClickEvent::getBrowser))
                .countryDistribution(buildDistribution(events, ClickEvent::getCountry))
                .referrerDistribution(buildDistribution(events, ClickEvent::getReferrer))
                .build();
    }

    @Transactional(readOnly = true)
    public List<TimeSeriesPointResponse> getLinkClicksSeries(Long userId, Long linkId, String range, String startDate, String endDate) {
        linkService.findOwnedLink(userId, linkId);
        DateRange dateRange = resolveDateRange(range != null ? range : "30d", startDate, endDate);
        List<ClickEvent> events = clickEventRepository.findUrlClicksBetween(linkId, dateRange.start(), dateRange.end());
        return buildTimeSeries(events, dateRange);
    }

    @Transactional(readOnly = true)
    public List<DistributionItemResponse> getLinkDevices(Long userId, Long linkId, String range, String startDate, String endDate) {
        linkService.findOwnedLink(userId, linkId);
        DateRange dateRange = resolveDateRange(range != null ? range : "30d", startDate, endDate);
        List<ClickEvent> events = clickEventRepository.findUrlClicksBetween(linkId, dateRange.start(), dateRange.end());
        return buildDistribution(events, ClickEvent::getDeviceType);
    }

    @Transactional(readOnly = true)
    public List<DistributionItemResponse> getLinkCountries(Long userId, Long linkId, String range, String startDate, String endDate) {
        linkService.findOwnedLink(userId, linkId);
        DateRange dateRange = resolveDateRange(range != null ? range : "30d", startDate, endDate);
        List<ClickEvent> events = clickEventRepository.findUrlClicksBetween(linkId, dateRange.start(), dateRange.end());
        return buildDistribution(events, ClickEvent::getCountry);
    }

    @Transactional(readOnly = true)
    public List<DistributionItemResponse> getLinkReferrers(Long userId, Long linkId, String range, String startDate, String endDate) {
        linkService.findOwnedLink(userId, linkId);
        DateRange dateRange = resolveDateRange(range != null ? range : "30d", startDate, endDate);
        List<ClickEvent> events = clickEventRepository.findUrlClicksBetween(linkId, dateRange.start(), dateRange.end());
        return buildDistribution(events, ClickEvent::getReferrer);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUserNotifications(Long userId) {
        List<NotificationResponse> notifications = new ArrayList<>();
        Instant now = Instant.now();
        Instant sevenDaysLater = now.plus(7, ChronoUnit.DAYS);

        List<Url> expiringSoon = urlRepository.findExpiringSoon(userId, now, sevenDaysLater);
        for (Url url : expiringSoon) {
            notifications.add(NotificationResponse.builder()
                    .id("exp-" + url.getId())
                    .type("WARNING")
                    .title("Link expiring soon")
                    .message("/" + url.getShortCode() + " expires on " + LocalDateTime.ofInstant(url.getExpiresAt(), ZoneOffset.UTC).toLocalDate())
                    .linkId(url.getId())
                    .timestamp(url.getExpiresAt())
                    .build());
        }

        List<Url> recent = urlRepository.findRecentLinksByUserId(userId, PageRequest.of(0, 3));
        for (Url url : recent) {
            if (url.getClickCount() >= 10) {
                notifications.add(NotificationResponse.builder()
                        .id("milestone-" + url.getId())
                        .type("SUCCESS")
                        .title("Link traffic milestone")
                        .message((url.getTitle() != null ? url.getTitle() : "/" + url.getShortCode()) + " reached " + url.getClickCount() + " total clicks")
                        .linkId(url.getId())
                        .timestamp(url.getLastClickedAt() != null ? url.getLastClickedAt() : url.getCreatedAt())
                        .build());
            }
        }

        return notifications;
    }

    private DateRange resolveDateRange(String range, String startDate, String endDate) {
        Instant now = Instant.now();
        if ("custom".equalsIgnoreCase(range)) {
            if (startDate == null || endDate == null || startDate.isBlank() || endDate.isBlank()) {
                throw new BadRequestException("Start date and end date are required for custom range");
            }
            try {
                LocalDate start = LocalDate.parse(startDate);
                LocalDate end = LocalDate.parse(endDate);
                if (end.isBefore(start)) {
                    throw new BadRequestException("End date must be on or after start date");
                }
                Instant startInst = start.atStartOfDay(ZoneOffset.UTC).toInstant();
                Instant endInst = end.plusDays(1).atStartOfDay(ZoneOffset.UTC).minusNanos(1).toInstant();
                boolean hourly = ChronoUnit.DAYS.between(start, end) <= 1;
                return new DateRange(startInst, endInst, hourly);
            } catch (BadRequestException ex) {
                throw ex;
            } catch (Exception ex) {
                throw new BadRequestException("Invalid date format. Expected YYYY-MM-DD");
            }
        }

        return switch (range.toLowerCase(Locale.ROOT)) {
            case "24h" -> new DateRange(now.minus(24, ChronoUnit.HOURS), now, true);
            case "7d" -> new DateRange(now.minus(6, ChronoUnit.DAYS).truncatedTo(ChronoUnit.DAYS), now, false);
            case "90d" -> new DateRange(now.minus(89, ChronoUnit.DAYS).truncatedTo(ChronoUnit.DAYS), now, false);
            default -> new DateRange(now.minus(29, ChronoUnit.DAYS).truncatedTo(ChronoUnit.DAYS), now, false);
        };
    }

    private List<TimeSeriesPointResponse> buildTimeSeries(List<ClickEvent> events, DateRange range) {
        Map<String, Long> buckets = new LinkedHashMap<>();

        if (range.hourly()) {
            ZonedDateTime cursor = ZonedDateTime.ofInstant(range.start(), ZoneOffset.UTC).truncatedTo(ChronoUnit.HOURS);
            ZonedDateTime end = ZonedDateTime.ofInstant(range.end(), ZoneOffset.UTC).truncatedTo(ChronoUnit.HOURS);
            while (!cursor.isAfter(end)) {
                buckets.put(cursor.format(HOUR_FORMATTER), 0L);
                cursor = cursor.plusHours(1);
            }
            for (ClickEvent event : events) {
                String key = ZonedDateTime.ofInstant(event.getClickedAt(), ZoneOffset.UTC).format(HOUR_FORMATTER);
                buckets.computeIfPresent(key, (k, v) -> v + 1);
            }
        } else {
            LocalDate cursor = LocalDate.ofInstant(range.start(), ZoneOffset.UTC);
            LocalDate end = LocalDate.ofInstant(range.end(), ZoneOffset.UTC);
            while (!cursor.isAfter(end)) {
                buckets.put(cursor.format(DAY_FORMATTER), 0L);
                cursor = cursor.plusDays(1);
            }
            for (ClickEvent event : events) {
                String key = LocalDate.ofInstant(event.getClickedAt(), ZoneOffset.UTC).format(DAY_FORMATTER);
                buckets.computeIfPresent(key, (k, v) -> v + 1);
            }
        }

        return buckets.entrySet().stream()
                .map(e -> new TimeSeriesPointResponse(e.getKey(), e.getValue()))
                .toList();
    }

    private List<TimeSeriesPointResponse> buildMonthlySeries(List<ClickEvent> events, int months) {
        Map<String, Long> buckets = new LinkedHashMap<>();
        YearMonth startYm = YearMonth.now(ZoneOffset.UTC).minusMonths(months - 1L);
        for (int i = 0; i < months; i++) {
            YearMonth ym = startYm.plusMonths(i);
            buckets.put(ym.format(MONTH_FORMATTER), 0L);
        }
        for (ClickEvent event : events) {
            YearMonth ym = YearMonth.from(ZonedDateTime.ofInstant(event.getClickedAt(), ZoneOffset.UTC));
            buckets.computeIfPresent(ym.format(MONTH_FORMATTER), (k, v) -> v + 1);
        }
        return buckets.entrySet().stream()
                .map(e -> new TimeSeriesPointResponse(e.getKey(), e.getValue()))
                .toList();
    }

    private List<DistributionItemResponse> buildDistribution(List<ClickEvent> events, Function<ClickEvent, String> extractor) {
        if (events.isEmpty()) {
            return List.of();
        }
        long total = events.size();
        Map<String, Long> counts = events.stream()
                .collect(Collectors.groupingBy(
                        e -> {
                            String val = extractor.apply(e);
                            return (val == null || val.isBlank()) ? "Unknown" : val;
                        },
                        Collectors.counting()
                ));

        return counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(e -> DistributionItemResponse.builder()
                        .name(e.getKey())
                        .count(e.getValue())
                        .percentage(Math.round((e.getValue() * 1000.0) / total) / 10.0)
                        .build())
                .toList();
    }
}
