package com.urlshortener.dto.request;

import com.urlshortener.validation.SafeUrl;
import com.urlshortener.validation.ValidAlias;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.Instant;
import java.util.List;

@Data
public class CreateLinkRequest {

    @NotBlank(message = "Original URL is required")
    @SafeUrl
    @Size(max = 2048, message = "URL cannot exceed 2048 characters")
    private String originalUrl;

    @ValidAlias
    private String customAlias;

    @Size(max = 255, message = "Title cannot exceed 255 characters")
    private String title;

    private Instant expiresAt;

    private Long campaignId;

    private List<Long> tagIds;
}
