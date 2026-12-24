
package com.aarovya.common.util;

import java.math.BigDecimal;
import java.util.Collection;

import com.aarovya.clinical.exception.BadRequestException;

public final class ValidationUtils {

    private ValidationUtils() {

    }


    // Validate positive resource ID

    public static void requirePositiveId(
            Long id,
            String fieldName) {

        if (id == null || id <= 0) {

            throw new BadRequestException(
                    fieldName
                    + " must be a positive ID");
        }
    }


    // Validate required value

    public static <T> T requireNonNull(
            T value,
            String fieldName) {

        if (value == null) {

            throw new BadRequestException(
                    fieldName + " is required");
        }

        return value;
    }


    // Validate required text

    public static String requireNonBlank(
            String value,
            String fieldName) {

        if (value == null || value.isBlank()) {

            throw new BadRequestException(
                    fieldName + " is required");
        }

        return value;
    }


    // Validate maximum text length

    public static void requireMaxLength(
            String value,
            int maxLength,
            String fieldName) {

        if (maxLength < 0) {

            throw new IllegalArgumentException(
                    "Invalid maximum length");
        }

        if (value != null
                && value.length() > maxLength) {

            throw new BadRequestException(
                    fieldName
                    + " cannot exceed "
                    + maxLength
                    + " characters");
        }
    }


    // Validate and normalize required text

    public static String normalizeRequiredText(
            String value,
            int maxLength,
            String fieldName) {

        requireNonBlank(value, fieldName);

        requireMaxLength(
                value,
                maxLength,
                fieldName);

        return value.strip();
    }


    // Normalize optional text

    public static String normalizeOptionalText(
            String value,
            int maxLength,
            String fieldName) {

        if (value == null) {

            return null;
        }

        requireMaxLength(
                value,
                maxLength,
                fieldName);

        String normalized = value.strip();

        return normalized.isEmpty()
                ? null
                : normalized;
    }


    // Validate non-negative integer

    public static void requireNonNegative(
            Integer value,
            String fieldName) {

        if (value == null || value < 0) {

            throw new BadRequestException(
                    fieldName
                    + " must be zero or greater");
        }
    }


    // Validate positive monetary amount

    public static void requirePositiveAmount(
            BigDecimal amount,
            String fieldName) {

        if (amount == null
                || amount.compareTo(
                    BigDecimal.ZERO) <= 0) {

            throw new BadRequestException(
                    fieldName
                    + " must be greater than zero");
        }
    }


    // Validate non-negative monetary amount

    public static void requireNonNegativeAmount(
            BigDecimal amount,
            String fieldName) {

        if (amount == null
                || amount.compareTo(
                    BigDecimal.ZERO) < 0) {

            throw new BadRequestException(
                    fieldName
                    + " must be zero or greater");
        }
    }


    // Validate NUMERIC(12,2) monetary value

    public static void requireValidMoney(
            BigDecimal amount,
            String fieldName) {

        requireNonNegativeAmount(
                amount,
                fieldName);

        BigDecimal normalized =
                amount.stripTrailingZeros();

        BigDecimal maximum =
                new BigDecimal("9999999999.99");

        if (normalized.scale() > 2
                || amount.compareTo(maximum) > 0) {

            throw new BadRequestException(
                    fieldName
                    + " exceeds supported monetary precision");
        }
    }


    // Validate required collection

    public static void requireNonEmpty(
            Collection<?> values,
            String fieldName) {

        if (values == null || values.isEmpty()) {

            throw new BadRequestException(
                    fieldName + " cannot be empty");
        }
    }


    // Validate maximum collection size

    public static void requireMaxSize(
            Collection<?> values,
            int maxSize,
            String fieldName) {

        if (maxSize < 0) {

            throw new IllegalArgumentException(
                    "Invalid maximum collection size");
        }

        if (values != null
                && values.size() > maxSize) {

            throw new BadRequestException(
                    fieldName
                    + " cannot contain more than "
                    + maxSize
                    + " items");
        }
    }


    // Validate business input condition

    public static void requireCondition(
            boolean condition,
            String message) {

        if (!condition) {

            throw new BadRequestException(message);
        }
    }

}
