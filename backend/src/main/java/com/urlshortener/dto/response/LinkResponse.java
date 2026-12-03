package com.urlshortener.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LinkResponse {
    private Long id;
    private String shortCode;
    private String shortUrl;
    private String originalUrl;
    private String title;
    private boolean customAlias;
    private String status;
    private boolean expired;
    private Instant expiresAt;
    private long clickCount;
    private Instant lastClickedAt;
    private Long campaignId;
    private String campaignName;
    private List<TagResponse> tags;
    private Instant createdAt;
    private Instant updatedAt;
}
