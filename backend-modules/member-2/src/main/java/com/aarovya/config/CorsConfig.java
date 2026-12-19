
package com.aarovya.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;


@Configuration
@Profile("(dev | test) & !prod & !production")
public class CorsConfig {


    // ==========================================
    // 1. CONFIGURATION
    // ==========================================

    private final String allowedOrigins;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public CorsConfig(

            @Value("${aarovya.security.cors.allowed-origins:http://localhost:3000,http://localhost:5173}")
            String allowedOrigins) {

        this.allowedOrigins = allowedOrigins;
    }


    // ==========================================
    // 3. CORS CONFIGURATION
    // ==========================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();


        // --------------------------------------
        // Allowed frontend origins
        // --------------------------------------

        List<String> origins =
                Arrays.stream(allowedOrigins.split(","))
                        .map(String::trim)
                        .filter(origin -> !origin.isEmpty())
                        .distinct()
                        .toList();

        if (origins.isEmpty()) {

            throw new IllegalStateException(
                    "CORS allowed origins must be configured");
        }

        if (origins.stream()
                .anyMatch(origin -> origin.contains("*"))) {

            throw new IllegalStateException(
                    "Wildcard CORS origins are not allowed");
        }

        configuration.setAllowedOrigins(origins);


        // --------------------------------------
        // Allowed HTTP methods
        // --------------------------------------

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"));


        // --------------------------------------
        // Allowed request headers
        // --------------------------------------

        configuration.setAllowedHeaders(
                List.of(
                        "Authorization",
                        "Content-Type",
                        "Accept",
                        "Idempotency-Key"));


        // --------------------------------------
        // Exposed response headers
        // --------------------------------------

        configuration.setExposedHeaders(
                List.of(
                        "Location",
                        "WWW-Authenticate"));


        // --------------------------------------
        // Bearer token authentication
        // No cross-origin cookie authentication
        // --------------------------------------

        configuration.setAllowCredentials(false);


        // --------------------------------------
        // Preflight cache duration
        // --------------------------------------

        configuration.setMaxAge(3600L);


        // --------------------------------------
        // Apply only to versioned REST APIs
        // --------------------------------------

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/api/v1/**",
                configuration);

        return source;
    }

}
