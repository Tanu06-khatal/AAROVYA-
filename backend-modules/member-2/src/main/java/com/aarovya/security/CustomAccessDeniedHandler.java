
package com.aarovya.security;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;


@Component
public class CustomAccessDeniedHandler
        implements AccessDeniedHandler {

    private final ObjectMapper objectMapper;


    // Constructor injection

    public CustomAccessDeniedHandler(
            ObjectMapper objectMapper) {

        this.objectMapper = objectMapper;
    }


    // Handle authorization failure

    @Override
    public void handle(

            HttpServletRequest request,

            HttpServletResponse response,

            AccessDeniedException accessDeniedException)

            throws IOException, ServletException {

        response.setStatus(
                HttpServletResponse.SC_FORBIDDEN);

        response.setContentType(
                MediaType.APPLICATION_JSON_VALUE);

        response.setCharacterEncoding("UTF-8");

        response.setHeader(
                HttpHeaders.CACHE_CONTROL,
                "no-store");

        Map<String, Object> errorResponse =
                new LinkedHashMap<>();

        errorResponse.put(
                "timestamp",
                OffsetDateTime.now(
                        ZoneOffset.UTC).toString());

        errorResponse.put("status", 403);

        errorResponse.put(
                "error",
                "Forbidden");

        errorResponse.put(
                "message",
                "You do not have permission to access this resource");

        errorResponse.put(
                "path",
                request.getRequestURI());

        errorResponse.put(
                "validationErrors",
                Map.of());

        objectMapper.writeValue(
                response.getOutputStream(),
                errorResponse);
    }

}
