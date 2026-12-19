
package com.aarovya.security;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;


@Component
public class JwtAuthenticationEntryPoint
        implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;


    // Constructor injection

    public JwtAuthenticationEntryPoint(
            ObjectMapper objectMapper) {

        this.objectMapper = objectMapper;
    }


    // Handle authentication failure

    @Override
    public void commence(

            HttpServletRequest request,

            HttpServletResponse response,

            AuthenticationException authException)

            throws IOException, ServletException {

        response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED);

        response.setContentType(
                MediaType.APPLICATION_JSON_VALUE);

        response.setCharacterEncoding("UTF-8");

        response.setHeader(
                HttpHeaders.WWW_AUTHENTICATE,
                "Bearer");

        response.setHeader(
                HttpHeaders.CACHE_CONTROL,
                "no-store");

        Map<String, Object> errorResponse =
                new LinkedHashMap<>();

        errorResponse.put(
                "timestamp",
                OffsetDateTime.now(
                        ZoneOffset.UTC).toString());

        errorResponse.put("status", 401);

        errorResponse.put(
                "error",
                "Unauthorized");

        errorResponse.put(
                "message",
                "Valid authentication is required");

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
