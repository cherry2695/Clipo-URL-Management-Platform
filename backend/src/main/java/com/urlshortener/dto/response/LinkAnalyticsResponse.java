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
public class LinkAnalyticsResponse {
    private LinkResponse link;
    private long totalClicks;
    private long estimatedUniqueVisitors;
    private long clicksToday;
    private long clicksThisWeek;
    private long clicksThisMonth;
    private List<TimeSeriesPointResponse> clicksOverTime;
    private List<DistributionItemResponse> deviceDistribution;
    private List<DistributionItemResponse> browserDistribution;
    private List<DistributionItemResponse> countryDistribution;
    private List<DistributionItemResponse> referrerDistribution;
}
