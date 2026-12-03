package com.urlshortener.controller;

import com.urlshortener.dto.request.TagRequest;
import com.urlshortener.dto.response.ApiResponse;
import com.urlshortener.dto.response.TagResponse;
import com.urlshortener.security.UserPrincipal;
import com.urlshortener.service.TagService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tags")
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;

    @PostMapping
    public ResponseEntity<ApiResponse<TagResponse>> createTag(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody TagRequest request
    ) {
        TagResponse created = tagService.createTag(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tag created successfully", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TagResponse>>> getTags(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(tagService.getUserTags(principal.getId())));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<TagResponse>> updateTag(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody TagRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Tag updated successfully",
                tagService.updateTag(principal.getId(), id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTag(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        tagService.deleteTag(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Tag deleted successfully", null));
    }
}
