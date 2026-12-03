package com.urlshortener.controller;

import com.urlshortener.dto.request.CreateLinkRequest;
import com.urlshortener.dto.request.UpdateLinkRequest;
import com.urlshortener.dto.request.UpdateLinkStatusRequest;
import com.urlshortener.dto.response.ApiResponse;
import com.urlshortener.dto.response.LinkResponse;
import com.urlshortener.dto.response.PagedResponse;
import com.urlshortener.security.UserPrincipal;
import com.urlshortener.service.LinkService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/links")
@RequiredArgsConstructor
public class LinkController {

    private final LinkService linkService;

    @PostMapping
    public ResponseEntity<ApiResponse<LinkResponse>> createLink(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateLinkRequest request
    ) {
        LinkResponse created = linkService.createLink(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Short link created successfully", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<LinkResponse>>> getLinks(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long campaignId,
            @RequestParam(required = false) Long tagId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        PagedResponse<LinkResponse> result = linkService.getLinks(
                principal.getId(), search, status, campaignId, tagId, page, size, sortBy, sortDir
        );
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LinkResponse>> getLinkById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(linkService.getLinkById(principal.getId(), id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<LinkResponse>> updateLink(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateLinkRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Link updated successfully",
                linkService.updateLink(principal.getId(), id, request)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<LinkResponse>> updateLinkStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateLinkStatusRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Link status updated",
                linkService.updateLinkStatus(principal.getId(), id, request.getStatus())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteLink(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        linkService.deleteLink(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Link deleted successfully", null));
    }
}
