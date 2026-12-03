package com.urlshortener.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class CreateQrCodeRequest {

    @NotNull(message = "Link ID is required")
    private Long linkId;

    @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Foreground color must be a valid hex code (e.g. #172033)")
    private String foregroundColor = "#172033";

    @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Background color must be a valid hex code (e.g. #FFFFFF)")
    private String backgroundColor = "#FFFFFF";

    @Min(value = 150, message = "Size must be at least 150px")
    @Max(value = 1000, message = "Size cannot exceed 1000px")
    private Integer size = 300;
}
