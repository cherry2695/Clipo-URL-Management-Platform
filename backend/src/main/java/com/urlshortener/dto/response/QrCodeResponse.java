package com.urlshortener.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QrCodeResponse {
    private Long id;
    private Long linkId;
    private String linkTitle;
    private String shortCode;
    private String shortUrl;
    private String originalUrl;
    private String foregroundColor;
    private String backgroundColor;
    private int size;
    private String format;
    private String imageDataUrl;
    private Instant createdAt;
}
