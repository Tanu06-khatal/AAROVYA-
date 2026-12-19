package com.aarovya.common.web;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Page;

import jakarta.servlet.http.HttpServletRequest;

/** Temporary common response format until Member 1 supplies the shared API response classes. */
public final class ApiResponses {

    private ApiResponses() {
    }

    public static Map<String, Object> response(Object data, String requestId) {
        return Map.of("data", data, "meta", Map.of("requestId", requestId));
    }

    public static Map<String, Object> pageResponse(Page<?> page, String requestId) {
        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("requestId", requestId);
        meta.put("page", page.getNumber());
        meta.put("size", page.getSize());
        meta.put("total", page.getTotalElements());
        return Map.of("data", page.getContent(), "meta", meta);
    }

    public static String requestId(HttpServletRequest request) {
        Object existing = request.getAttribute("aarovya.requestId");
        if (existing instanceof String id) {
            return id;
        }
        String id = UUID.randomUUID().toString();
        request.setAttribute("aarovya.requestId", id);
        return id;
    }
}
