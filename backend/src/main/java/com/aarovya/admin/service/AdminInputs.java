package com.aarovya.admin.service;


import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;

import com.aarovya.record.exception.RecordException;

final class AdminInputs {

    private AdminInputs() {
    }

    static void validateId(Long id) {
        if (id == null || id <= 0) {
            throw invalid("A positive ID is required.");
        }
    }

    static boolean validText(String text) {
        return text != null && !text.isBlank() && text.length() <= 10000 && text.indexOf('\0') < 0;
    }

    static PageRequest pageRequest(int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw invalid("Page must be non-negative and size must be between 1 and 100.");
        }
        return PageRequest.of(page, size);
    }

    static boolean validPage(Page<?> page, PageRequest requested) {
        if (page == null || page.getNumber() != requested.getPageNumber()
                || page.getSize() != requested.getPageSize()
                || page.getNumberOfElements() > requested.getPageSize() || page.getTotalElements() < 0)
            return false;
        long available = Math.max(0, page.getTotalElements() - requested.getOffset());
        return page.getNumberOfElements() == Math.min(available, requested.getPageSize());
    }

    static RecordException invalid(String message) {
        return new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", message);
    }

    static RecordException unavailable(String message) {
        return new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "DEPENDENCY_UNAVAILABLE", message);
    }
}
