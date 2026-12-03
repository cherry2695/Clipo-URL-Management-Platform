package com.urlshortener.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.net.InetAddress;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;
import java.util.Set;

public class SafeUrlValidator implements ConstraintValidator<SafeUrl, String> {

    private static final Set<String> ALLOWED_SCHEMES = Set.of("http", "https");
    private static final Set<String> BLOCKED_HOSTS = Set.of("169.254.169.254", "0.0.0.0", "metadata.google.internal");

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true; // @NotBlank handles required check separately
        }
        String trimmed = value.trim();
        if (trimmed.length() > 2048) {
            return false;
        }
        try {
            URI uri = new URI(trimmed);
            String scheme = uri.getScheme();
            if (scheme == null || !ALLOWED_SCHEMES.contains(scheme.toLowerCase(Locale.ROOT))) {
                return false;
            }
            String host = uri.getHost();
            if (host == null || host.isBlank()) {
                return false;
            }
            String lowerHost = host.toLowerCase(Locale.ROOT);
            if (BLOCKED_HOSTS.contains(lowerHost)) {
                return false;
            }
            if (isLinkLocalOrMulticast(lowerHost)) {
                return false;
            }
            return lowerHost.contains(".") || "localhost".equals(lowerHost);
        } catch (URISyntaxException e) {
            return false;
        }
    }

    private boolean isLinkLocalOrMulticast(String host) {
        if (!host.matches("^\\d+\\.\\d+\\.\\d+\\.\\d+$")) {
            return false;
        }
        try {
            InetAddress address = InetAddress.getByName(host);
            return address.isLinkLocalAddress() || address.isMulticastAddress() || address.isAnyLocalAddress();
        } catch (Exception e) {
            return false;
        }
    }
}
