package com.urlshortener.dto.request;

import com.urlshortener.entity.LinkStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateLinkStatusRequest {

    @NotNull(message = "Status is required")
    private LinkStatus status;
}
