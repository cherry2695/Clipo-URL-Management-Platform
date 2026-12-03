package com.urlshortener.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import com.google.zxing.client.j2se.MatrixToImageConfig;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.urlshortener.dto.request.CreateQrCodeRequest;
import com.urlshortener.dto.response.QrCodeResponse;
import com.urlshortener.entity.QrCode;
import com.urlshortener.entity.Url;
import com.urlshortener.entity.User;
import com.urlshortener.exception.BadRequestException;
import com.urlshortener.exception.ResourceNotFoundException;
import com.urlshortener.mapper.EntityMapper;
import com.urlshortener.repository.QrCodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class QrCodeService {

    private final QrCodeRepository qrCodeRepository;
    private final LinkService linkService;
    private final AuthService authService;
    private final EntityMapper mapper;

    @Transactional
    public QrCodeResponse createQrCode(Long userId, CreateQrCodeRequest request) {
        Url url = linkService.findOwnedLink(userId, request.getLinkId());
        User user = authService.findUserOrThrow(userId);

        String fg = request.getForegroundColor() != null ? request.getForegroundColor().toUpperCase() : "#172033";
        String bg = request.getBackgroundColor() != null ? request.getBackgroundColor().toUpperCase() : "#FFFFFF";
        int size = request.getSize() != null ? request.getSize() : 300;

        String targetShortUrl = mapper.buildShortUrl(url.getShortCode());
        byte[] pngBytes = generatePngBytes(targetShortUrl, size, fg, bg);

        QrCode qrCode = QrCode.builder()
                .url(url)
                .user(user)
                .foregroundColor(fg)
                .backgroundColor(bg)
                .size(size)
                .format("PNG")
                .imageData(pngBytes)
                .build();

        QrCode saved = qrCodeRepository.save(qrCode);
        return mapper.toQrCodeResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<QrCodeResponse> getUserQrCodes(Long userId) {
        return qrCodeRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(mapper::toQrCodeResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public QrCodeResponse getQrCodeById(Long userId, Long qrId) {
        QrCode qr = findOwnedQrCode(userId, qrId);
        return mapper.toQrCodeResponse(qr);
    }

    @Transactional(readOnly = true)
    public QrCode findOwnedQrCode(Long userId, Long qrId) {
        return qrCodeRepository.findByIdAndUserId(qrId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("QR code not found"));
    }

    @Transactional
    public void deleteQrCode(Long userId, Long qrId) {
        QrCode qr = findOwnedQrCode(userId, qrId);
        qrCodeRepository.delete(qr);
    }

    public byte[] generatePngBytes(String content, int size, String fgHex, String bgHex) {
        try {
            QRCodeWriter writer = new QRCodeWriter();
            Map<EncodeHintType, Object> hints = Map.of(
                    EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M,
                    EncodeHintType.MARGIN, 2,
                    EncodeHintType.CHARACTER_SET, "UTF-8"
            );
            BitMatrix bitMatrix = writer.encode(content, BarcodeFormat.QR_CODE, size, size, hints);
            int onColor = parseArgbHex(fgHex);
            int offColor = parseArgbHex(bgHex);
            MatrixToImageConfig config = new MatrixToImageConfig(onColor, offColor);

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(bitMatrix, "PNG", out, config);
            return out.toByteArray();
        } catch (Exception e) {
            throw new BadRequestException("Unable to generate QR code image");
        }
    }

    private int parseArgbHex(String hex) {
        String clean = hex.startsWith("#") ? hex.substring(1) : hex;
        return 0xFF000000 | Integer.parseInt(clean, 16);
    }
}
