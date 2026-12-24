
package com.aarovya.common.util;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;

import com.aarovya.clinical.exception.BadRequestException;

public final class DateTimeUtils {

    private DateTimeUtils() {

    }


    // Current UTC timestamp

    public static OffsetDateTime nowUtc() {

        return OffsetDateTime.now(
                ZoneOffset.UTC);
    }


    // Current UTC timestamp using supplied clock

    public static OffsetDateTime nowUtc(
            Clock clock) {

        return OffsetDateTime.ofInstant(
                clock.instant(),
                ZoneOffset.UTC);
    }


    // Convert timestamp to UTC

    public static OffsetDateTime toUtc(
            OffsetDateTime dateTime) {

        if (dateTime == null) {

            return null;
        }

        return dateTime.withOffsetSameInstant(
                ZoneOffset.UTC);
    }


    // Validate required future timestamp

    public static void requireFuture(
            OffsetDateTime dateTime,
            String fieldName) {

        requireFuture(
                dateTime,
                fieldName,
                Clock.systemUTC());
    }


    // Validate future timestamp using supplied clock

    public static void requireFuture(
            OffsetDateTime dateTime,
            String fieldName,
            Clock clock) {

        if (dateTime == null
                || !dateTime.toInstant()
                    .isAfter(clock.instant())) {

            throw new BadRequestException(
                    fieldName
                    + " must be in the future");
        }
    }


    // Validate past or present timestamp

    public static void requirePastOrPresent(
            OffsetDateTime dateTime,
            String fieldName) {

        if (dateTime == null
                || dateTime.isAfter(nowUtc())) {

            throw new BadRequestException(
                    fieldName
                    + " cannot be in the future");
        }
    }


    // Validate timestamp range

    public static void requireValidTimeRange(
            OffsetDateTime startTime,
            OffsetDateTime endTime) {

        if (startTime == null
                || endTime == null) {

            throw new BadRequestException(
                    "Start time and end time are required");
        }

        if (!endTime.isAfter(startTime)) {

            throw new BadRequestException(
                    "End time must be after start time");
        }
    }


    // Validate date range

    public static void requireValidDateRange(
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null) {

            throw new BadRequestException(
                    "Start date is required");
        }

        if (endDate != null
                && endDate.isBefore(startDate)) {

            throw new BadRequestException(
                    "End date cannot be before start date");
        }
    }


    // Validate timezone

    public static ZoneId requireValidTimezone(
            String timezone) {

        if (timezone == null
                || timezone.isBlank()
                || !ZoneId.getAvailableZoneIds()
                    .contains(timezone)) {

            throw new BadRequestException(
                    "A valid timezone is required");
        }

        return ZoneId.of(timezone);
    }


    // Get current date in supplied timezone

    public static LocalDate today(
            String timezone) {

        ZoneId zoneId =
                requireValidTimezone(timezone);

        return LocalDate.now(zoneId);
    }


    // Get start of local day as UTC timestamp

    public static OffsetDateTime startOfDayUtc(
            LocalDate date,
            String timezone) {

        if (date == null) {

            throw new BadRequestException(
                    "Date is required");
        }

        ZoneId zoneId =
                requireValidTimezone(timezone);

        return date.atStartOfDay(zoneId)
                .toOffsetDateTime()
                .withOffsetSameInstant(
                        ZoneOffset.UTC);
    }


    // Get exclusive end of local day in UTC

    public static OffsetDateTime endOfDayExclusiveUtc(
            LocalDate date,
            String timezone) {

        if (date == null) {

            throw new BadRequestException(
                    "Date is required");
        }

        return startOfDayUtc(
                date.plusDays(1),
                timezone);
    }


    // Calculate duration between timestamps

    public static long durationInMinutes(
            OffsetDateTime startTime,
            OffsetDateTime endTime) {

        requireValidTimeRange(
                startTime,
                endTime);

        return Duration.between(
                startTime,
                endTime).toMinutes();
    }


    // Check overlap using half-open time intervals

    public static boolean overlaps(
            OffsetDateTime firstStart,
            OffsetDateTime firstEnd,
            OffsetDateTime secondStart,
            OffsetDateTime secondEnd) {

        requireValidTimeRange(
                firstStart,
                firstEnd);

        requireValidTimeRange(
                secondStart,
                secondEnd);

        return firstStart.isBefore(secondEnd)
                && secondStart.isBefore(firstEnd);
    }

}
