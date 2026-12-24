
package com.aarovya.common.util;

import java.util.Set;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import com.aarovya.clinical.exception.BadRequestException;

public final class PaginationUtils {

    public static final int DEFAULT_PAGE = 0;

    public static final int DEFAULT_SIZE = 20;

    public static final int MAX_PAGE_SIZE = 100;

    private PaginationUtils() {

    }


    // Validate page number

    public static void validatePage(int page) {

        if (page < 0) {

            throw new BadRequestException(
                    "Page number cannot be negative");
        }
    }


    // Validate page size

    public static void validateSize(int size) {

        if (size < 1 || size > MAX_PAGE_SIZE) {

            throw new BadRequestException(
                    "Page size must be between 1 and "
                            + MAX_PAGE_SIZE);
        }
    }


    // Create default pagination

    public static Pageable defaultPageable() {

        return PageRequest.of(
                DEFAULT_PAGE,
                DEFAULT_SIZE);
    }


    // Create pagination without sorting

    public static Pageable create(
            int page,
            int size) {

        validatePage(page);

        validateSize(size);

        return PageRequest.of(page, size);
    }


    // Create pagination with server-controlled sorting

    public static Pageable create(
            int page,
            int size,
            Sort sort) {

        validatePage(page);

        validateSize(size);

        if (sort == null) {

            throw new BadRequestException(
                    "Sort configuration is required");
        }

        return PageRequest.of(
                page,
                size,
                sort);
    }


    // Create ascending pagination

    public static Pageable ascending(
            int page,
            int size,
            String property) {

        validateProperty(property);

        return create(
                page,
                size,
                Sort.by(
                    Sort.Direction.ASC,
                    property));
    }


    // Create descending pagination

    public static Pageable descending(
            int page,
            int size,
            String property) {

        validateProperty(property);

        return create(
                page,
                size,
                Sort.by(
                    Sort.Direction.DESC,
                    property));
    }


    // Validate client-requested sorting

    public static Pageable createAllowedSort(
            int page,
            int size,
            String property,
            String direction,
            Set<String> allowedProperties) {

        validateProperty(property);

        if (allowedProperties == null
                || !allowedProperties.contains(property)) {

            throw new BadRequestException(
                    "Unsupported sorting field");
        }

        if (direction == null
                || (!direction.equalsIgnoreCase("ASC")
                && !direction.equalsIgnoreCase("DESC"))) {

            throw new BadRequestException(
                    "Sort direction must be ASC or DESC");
        }

        Sort.Direction sortDirection =
                Sort.Direction.fromString(direction);

        return create(
                page,
                size,
                Sort.by(sortDirection, property));
    }


    // Validate sorting property

    private static void validateProperty(
            String property) {

        if (property == null
                || property.isBlank()) {

            throw new BadRequestException(
                    "Sorting property is required");
        }
    }

}
