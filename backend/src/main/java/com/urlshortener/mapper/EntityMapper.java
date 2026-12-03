package com.urlshortener.mapper;

import com.urlshortener.config.AppProperties;
import com.urlshortener.dto.response.*;
import com.urlshortener.entity.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Base64;
import java.util.Comparator;
import java.util.List;

@Component
@RequiredArgsConstructor
public class EntityMapper {

    private final AppProperties appProperties;

    public UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .company(user.getCompany())
                .timezone(user.getTimezone())
                .emailNotifications(user.isEmailNotifications())
                .weeklyDigest(user.isWeeklyDigest())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public TagResponse toTagResponse(Tag tag) {
        return TagResponse.builder()
                .id(tag.getId())
                .name(tag.getName())
                .color(tag.getColor())
                .linkCount(tag.getUrls() != null ? tag.getUrls().size() : 0)
                .createdAt(tag.getCreatedAt())
                .build();
    }

    public LinkResponse toLinkResponse(Url url) {
        List<TagResponse> tagDtos = url.getTags() == null ? List.of() : url.getTags().stream()
                .sorted(Comparator.comparing(Tag::getName))
                .map(t -> TagResponse.builder()
                        .id(t.getId())
                        .name(t.getName())
                        .color(t.getColor())
                        .createdAt(t.getCreatedAt())
                        .build())
                .toList();

        return LinkResponse.builder()
                .id(url.getId())
                .shortCode(url.getShortCode())
                .shortUrl(buildShortUrl(url.getShortCode()))
                .originalUrl(url.getOriginalUrl())
                .title(url.getTitle())
                .customAlias(url.isCustomAlias())
                .status(url.getStatus().name())
                .expired(url.isExpired())
                .expiresAt(url.getExpiresAt())
                .clickCount(url.getClickCount())
                .lastClickedAt(url.getLastClickedAt())
                .campaignId(url.getCampaign() != null ? url.getCampaign().getId() : null)
                .campaignName(url.getCampaign() != null ? url.getCampaign().getName() : null)
                .tags(tagDtos)
                .createdAt(url.getCreatedAt())
                .updatedAt(url.getUpdatedAt())
                .build();
    }

    public CampaignResponse toCampaignResponse(Campaign campaign, boolean includeLinks) {
        List<Url> urls = campaign.getUrls() == null ? List.of() : campaign.getUrls();
        long totalClicks = urls.stream().mapToLong(Url::getClickCount).sum();
        List<LinkResponse> linkDtos = includeLinks
                ? urls.stream().map(this::toLinkResponse).toList()
                : null;

        return CampaignResponse.builder()
                .id(campaign.getId())
                .name(campaign.getName())
                .description(campaign.getDescription())
                .linkCount(urls.size())
                .totalClicks(totalClicks)
                .createdAt(campaign.getCreatedAt())
                .updatedAt(campaign.getUpdatedAt())
                .links(linkDtos)
                .build();
    }

    public QrCodeResponse toQrCodeResponse(QrCode qrCode) {
        Url url = qrCode.getUrl();
        String base64 = Base64.getEncoder().encodeToString(qrCode.getImageData());
        return QrCodeResponse.builder()
                .id(qrCode.getId())
                .linkId(url.getId())
                .linkTitle(url.getTitle())
                .shortCode(url.getShortCode())
                .shortUrl(buildShortUrl(url.getShortCode()))
                .originalUrl(url.getOriginalUrl())
                .foregroundColor(qrCode.getForegroundColor())
                .backgroundColor(qrCode.getBackgroundColor())
                .size(qrCode.getSize())
                .format(qrCode.getFormat())
                .imageDataUrl("data:image/png;base64," + base64)
                .createdAt(qrCode.getCreatedAt())
                .build();
    }

    public String buildShortUrl(String shortCode) {
        String base = appProperties.getBaseUrl();
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        return base + "/" + shortCode;
    }
}
