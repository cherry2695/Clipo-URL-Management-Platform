package com.urlshortener.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = ValidAliasValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidAlias {
    String message() default "Custom alias must be 3-32 characters using letters, numbers, hyphens, or underscores, and cannot be a reserved keyword";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
