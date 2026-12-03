package com.urlshortener.util;

import jakarta.servlet.http.HttpServletRequest;

import java.net.URI;
import java.util.Locale;

public final class UserAgentParser {

    private UserAgentParser() {
    }

    public record ClientMetadata(
            String deviceType,
            String browser,
            String os,
            String country,
            String referrer
    ) {}

    public static ClientMetadata extract(HttpServletRequest request) {
        String userAgent = request.getHeader("User-Agent");
        String ua = userAgent == null ? "" : userAgent.toLowerCase(Locale.ROOT);

        String deviceType = detectDeviceType(ua);
        String browser = detectBrowser(ua);
        String os = detectOs(ua);
        String country = detectCountry(request);
        String referrer = detectReferrer(request.getHeader("Referer"));

        return new ClientMetadata(deviceType, browser, os, country, referrer);
    }

    private static String detectDeviceType(String ua) {
        if (ua.isBlank()) {
            return "Unknown";
        }
        if (ua.contains("bot") || ua.contains("crawler") || ua.contains("spider") || ua.contains("curl") || ua.contains("wget")) {
            return "Bot";
        }
        if (ua.contains("ipad") || ua.contains("tablet") || (ua.contains("android") && !ua.contains("mobile"))) {
            return "Tablet";
        }
        if (ua.contains("mobile") || ua.contains("iphone") || ua.contains("ipod") || ua.contains("android")) {
            return "Mobile";
        }
        return "Desktop";
    }

    private static String detectBrowser(String ua) {
        if (ua.isBlank()) return "Unknown";
        if (ua.contains("edg/") || ua.contains("edge/")) return "Edge";
        if (ua.contains("opr/") || ua.contains("opera")) return "Opera";
        if (ua.contains("chrome/") && !ua.contains("edg/")) return "Chrome";
        if (ua.contains("firefox/")) return "Firefox";
        if (ua.contains("safari/") && !ua.contains("chrome/")) return "Safari";
        return "Other";
    }

    private static String detectOs(String ua) {
        if (ua.isBlank()) return "Unknown";
        if (ua.contains("windows")) return "Windows";
        if (ua.contains("iphone") || ua.contains("ipad") || ua.contains("ios")) return "iOS";
        if (ua.contains("mac os") || ua.contains("macintosh")) return "macOS";
        if (ua.contains("android")) return "Android";
        if (ua.contains("linux")) return "Linux";
        return "Other";
    }

    private static String detectCountry(HttpServletRequest request) {
        String[] headers = {"CF-IPCountry", "X-Country-Code", "X-AppEngine-Country", "X-Vercel-IP-Country"};
        for (String header : headers) {
            String val = request.getHeader(header);
            if (val != null && !val.isBlank() && !"XX".equalsIgnoreCase(val) && !"T1".equalsIgnoreCase(val)) {
                return val.trim().toUpperCase(Locale.ROOT);
            }
        }
        return "Unknown";
    }

    private static String detectReferrer(String refererHeader) {
        if (refererHeader == null || refererHeader.isBlank()) {
            return "Direct";
        }
        try {
            URI uri = new URI(refererHeader.trim());
            String host = uri.getHost();
            if (host == null || host.isBlank()) {
                return "Direct";
            }
            return host.toLowerCase(Locale.ROOT);
        } catch (Exception e) {
            return "Direct";
        }
    }
}
