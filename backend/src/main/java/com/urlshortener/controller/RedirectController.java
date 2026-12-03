package com.urlshortener.controller;

import com.urlshortener.config.AppProperties;
import com.urlshortener.service.RedirectService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.HtmlUtils;

import java.net.URI;

@RestController
@RequiredArgsConstructor
public class RedirectController {

    private final RedirectService redirectService;
    private final AppProperties appProperties;

    @GetMapping("/{shortCode:[a-zA-Z0-9_-]{3,32}}")
    public ResponseEntity<String> redirect(@PathVariable String shortCode, HttpServletRequest request) {
        RedirectService.RedirectResolution resolution = redirectService.resolveAndTrack(shortCode, request);

        if (resolution.outcome() == RedirectService.RedirectOutcomeType.SUCCESS) {
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(resolution.destinationUrl()))
                    .header(HttpHeaders.CACHE_CONTROL, "no-store")
                    .build();
        }

        HttpStatus status = resolution.outcome() == RedirectService.RedirectOutcomeType.NOT_FOUND
                ? HttpStatus.NOT_FOUND
                : HttpStatus.GONE;

        String title;
        String message;
        switch (resolution.outcome()) {
            case DISABLED -> {
                title = "Link Disabled";
                message = "This short link has been disabled by its owner.";
            }
            case EXPIRED -> {
                title = "Link Expired";
                message = "This short link has expired and is no longer active.";
            }
            case INVALID_DESTINATION -> {
                title = "Unsafe Link Blocked";
                message = "This destination URL cannot be redirected safely.";
            }
            default -> {
                title = "Short Link Not Found";
                message = "We could not find a link matching this short URL.";
            }
        }

        String safeHome = HtmlUtils.htmlEscape(appProperties.getFrontendUrl());
        String safeCode = HtmlUtils.htmlEscape(shortCode);
        String html = """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <title>%s - Clipo</title>
                  <style>
                    body { font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; background:#F8FAFC; color:#172033; margin:0; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; }
                    .card { max-width:440px; width:100%%; background:#fff; border:1px solid #E5E7EB; border-radius:16px; padding:32px; text-align:center; box-shadow:0 10px 25px rgba(23,32,51,0.06); }
                    .badge { display:inline-block; padding:6px 12px; border-radius:9999px; background:#EEF2FF; color:#635BFF; font-weight:600; font-size:12px; margin-bottom:16px; }
                    h1 { font-size:22px; margin:0 0 10px; }
                    p { color:#64748B; font-size:15px; line-height:1.5; margin:0 0 24px; }
                    a { display:inline-block; background:#635BFF; color:#fff; text-decoration:none; padding:10px 20px; border-radius:10px; font-weight:600; font-size:14px; }
                    a:hover { background:#4F46E5; }
                  </style>
                </head>
                <body>
                  <div class="card">
                    <div class="badge">/%s</div>
                    <h1>%s</h1>
                    <p>%s</p>
                    <a href="%s">Go to Clipo</a>
                  </div>
                </body>
                </html>
                """.formatted(HtmlUtils.htmlEscape(title), safeCode, HtmlUtils.htmlEscape(title), HtmlUtils.htmlEscape(message), safeHome);

        return ResponseEntity.status(status)
                .contentType(MediaType.TEXT_HTML)
                .body(html);
    }
}
