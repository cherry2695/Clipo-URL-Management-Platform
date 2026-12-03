package com.urlshortener.controller;

import com.urlshortener.dto.response.*;
import com.urlshortener.security.UserPrincipal;
import com.urlshortener.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardAnalyticsResponse>> getDashboard(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "30d") String range,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                analyticsService.getDashboardAnalytics(principal.getId(), range, startDate, endDate)
        ));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getNotifications(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getUserNotifications(principal.getId())));
    }

    @GetMapping("/links/{id}")
    public ResponseEntity<ApiResponse<LinkAnalyticsResponse>> getLinkAnalytics(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "30d") String range,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                analyticsService.getLinkAnalytics(principal.getId(), id, range, startDate, endDate)
        ));
    }

    @GetMapping("/links/{id}/clicks")
    public ResponseEntity<ApiResponse<List<TimeSeriesPointResponse>>> getLinkClicks(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "30d") String range,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                analyticsService.getLinkClicksSeries(principal.getId(), id, range, startDate, endDate)
        ));
    }

    @GetMapping("/links/{id}/devices")
    public ResponseEntity<ApiResponse<List<DistributionItemResponse>>> getLinkDevices(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "30d") String range,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                analyticsService.getLinkDevices(principal.getId(), id, range, startDate, endDate)
        ));
    }

    @GetMapping("/links/{id}/countries")
    public ResponseEntity<ApiResponse<List<DistributionItemResponse>>> getLinkCountries(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "30d") String range,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                analyticsService.getLinkCountries(principal.getId(), id, range, startDate, endDate)
        ));
    }

    @GetMapping("/links/{id}/referrers")
    public ResponseEntity<ApiResponse<List<DistributionItemResponse>>> getLinkReferrers(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "30d") String range,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                analyticsService.getLinkReferrers(principal.getId(), id, range, startDate, endDate)
        ));
    }
}
