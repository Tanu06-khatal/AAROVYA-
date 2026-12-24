
package com.aarovya.common.dto;

import java.util.List;
import java.util.Objects;

import org.springframework.data.domain.Page;

public final class PageResponse<T> {

    private final List<T> content;

    private final int page;

    private final int size;

    private final long totalElements;

    private final int totalPages;

    private final boolean first;

    private final boolean last;

    private final boolean hasNext;

    private final boolean hasPrevious;


    // Constructor

    public PageResponse(
            List<T> content,
            int page,
            int size,
            long totalElements,
            int totalPages,
            boolean first,
            boolean last,
            boolean hasNext,
            boolean hasPrevious) {

        this.content = List.copyOf(content);

        this.page = page;

        this.size = size;

        this.totalElements = totalElements;

        this.totalPages = totalPages;

        this.first = first;

        this.last = last;

        this.hasNext = hasNext;

        this.hasPrevious = hasPrevious;
    }


    // Convert Spring Data Page into PageResponse

    public static <T> PageResponse<T> from(
            Page<T> result) {

        Objects.requireNonNull(
                result,
                "Page result is required");

        return new PageResponse<>(
                result.getContent(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.isFirst(),
                result.isLast(),
                result.hasNext(),
                result.hasPrevious());
    }


    // Getters

    public List<T> getContent() {

        return content;
    }


    public int getPage() {

        return page;
    }


    public int getSize() {

        return size;
    }


    public long getTotalElements() {

        return totalElements;
    }


    public int getTotalPages() {

        return totalPages;
    }


    public boolean isFirst() {

        return first;
    }


    public boolean isLast() {

        return last;
    }


    public boolean getHasNext() {

        return hasNext;
    }


    public boolean getHasPrevious() {

        return hasPrevious;
    }

}
