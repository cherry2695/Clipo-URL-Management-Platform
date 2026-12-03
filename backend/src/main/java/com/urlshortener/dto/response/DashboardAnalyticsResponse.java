package com.urlshortener.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardAnalyticsResponse {
    private long totalLinks;
    private long totalClicks;
    private long activeLinks;
    private long clicksToday;
    private List<TimeSeriesPointResponse> clicksOverTime;
    private List<TimeSeriesPointResponse> monthlyTraffic;
    private List<DistributionItemResponse> deviceDistribution;
    private List<DistributionItemResponse> countryDistribution;
    private List<DistributionItemResponse> referrerDistribution;
    private List<LinkResponse> topLinks;
    private List<LinkResponse> recentLinks;
}
