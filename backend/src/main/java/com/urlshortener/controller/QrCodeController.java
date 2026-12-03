package com.urlshortener.controller;

import com.urlshortener.dto.request.CreateQrCodeRequest;
import com.urlshortener.dto.response.ApiResponse;
import com.urlshortener.dto.response.QrCodeResponse;
import com.urlshortener.entity.QrCode;
import com.urlshortener.security.UserPrincipal;
import com.urlshortener.service.QrCodeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/qr-codes")
@RequiredArgsConstructor
public class QrCodeController {

    private final QrCodeService qrCodeService;

    @PostMapping
    public ResponseEntity<ApiResponse<QrCodeResponse>> createQrCode(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateQrCodeRequest request
    ) {
        QrCodeResponse created = qrCodeService.createQrCode(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("QR code generated successfully", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<QrCodeResponse>>> getQrCodes(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(qrCodeService.getUserQrCodes(principal.getId())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<QrCodeResponse>> getQrCodeById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(qrCodeService.getQrCodeById(principal.getId(), id)));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadQrCode(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        QrCode qr = qrCodeService.findOwnedQrCode(principal.getId(), id);
        String filename = "clipo-qr-" + qr.getUrl().getShortCode() + ".png";
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(qr.getImageData());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQrCode(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        qrCodeService.deleteQrCode(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.ok("QR code deleted successfully", null));
    }
}
