package com.urlshortener.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @Size(max = 120, message = "Company name cannot exceed 120 characters")
    private String company;

    @Size(max = 64, message = "Timezone cannot exceed 64 characters")
    private String timezone;

    private Boolean emailNotifications;
    private Boolean weeklyDigest;
}
