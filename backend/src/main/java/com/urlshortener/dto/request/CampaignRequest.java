package com.urlshortener.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CampaignRequest {

    @NotBlank(message = "Campaign name is required")
    @Size(min = 2, max = 120, message = "Campaign name must be between 2 and 120 characters")
    private String name;

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;
}
