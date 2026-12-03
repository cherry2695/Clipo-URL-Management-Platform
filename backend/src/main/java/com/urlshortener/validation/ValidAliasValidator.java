package com.urlshortener.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

public class ValidAliasValidator implements ConstraintValidator<ValidAlias, String> {

    private static final Pattern ALIAS_PATTERN = Pattern.compile("^[a-zA-Z0-9_-]{3,32}$");
    private static final Set<String> RESERVED_ALIASES = Set.of(
            "api", "login", "register", "forgot-password", "reset-password",
            "dashboard", "links", "analytics", "qr-codes", "campaigns",
            "tags", "settings", "actuator", "error", "health", "favicon.ico",
            "static", "assets", "public", "admin"
    );

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true;
        }
        String trimmed = value.trim();
        if (!ALIAS_PATTERN.matcher(trimmed).matches()) {
            return false;
        }
        return !RESERVED_ALIASES.contains(trimmed.toLowerCase(Locale.ROOT));
    }
}
