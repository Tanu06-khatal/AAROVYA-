
package com.aarovya.config;

import java.time.Duration;
import java.time.Instant;
import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import org.springframework.security.oauth2.core
        .DelegatingOAuth2TokenValidator;

import org.springframework.security.oauth2.core
        .OAuth2Error;

import org.springframework.security.oauth2.core
        .OAuth2TokenValidator;

import org.springframework.security.oauth2.core
        .OAuth2TokenValidatorResult;

import org.springframework.security.oauth2.jose.jws
        .MacAlgorithm;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;


@Configuration
@Profile("(dev | test) & !prod & !production")
public class JwtConfig {


    // ==========================================
    // 1. JWT CONFIGURATION
    // ==========================================

    private final String jwtSecret;

    private final String issuer;

    private final String audience;

    private final long maxLifetimeSeconds;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public JwtConfig(

            @Value("${aarovya.security.jwt.secret:}")
            String jwtSecret,

            @Value("${aarovya.security.jwt.issuer:aarovya-member2-dev}")
            String issuer,

            @Value("${aarovya.security.jwt.audience:aarovya-member2}")
            String audience,

            @Value("${aarovya.security.jwt.max-lifetime-seconds:900}")
            long maxLifetimeSeconds) {

        this.jwtSecret = jwtSecret;

        this.issuer = issuer;

        this.audience = audience;

        this.maxLifetimeSeconds = maxLifetimeSeconds;
    }


    // ==========================================
    // 3. JWT DECODER
    // ==========================================

    @Bean
    public JwtDecoder jwtDecoder() {

        validateConfiguration();

        SecretKey secretKey = createSecretKey();

        NimbusJwtDecoder decoder =
                NimbusJwtDecoder
                        .withSecretKey(secretKey)
                        .macAlgorithm(MacAlgorithm.HS256)
                        .build();


        OAuth2TokenValidator<Jwt> issuerValidator =
                JwtValidators.createDefaultWithIssuer(
                        issuer);


        OAuth2TokenValidator<Jwt> audienceValidator =
                this::validateAudience;


        OAuth2TokenValidator<Jwt> lifetimeValidator =
                this::validateLifetime;


        OAuth2TokenValidator<Jwt> combinedValidator =
                new DelegatingOAuth2TokenValidator<>(
                        issuerValidator,
                        audienceValidator,
                        lifetimeValidator);


        decoder.setJwtValidator(combinedValidator);

        return decoder;
    }


    // ==========================================
    // 4. CREATE HMAC SECRET KEY
    // ==========================================

    private SecretKey createSecretKey() {

        byte[] decodedSecret;

        try {

            decodedSecret =
                    Base64.getDecoder().decode(jwtSecret);

        } catch (IllegalArgumentException exception) {

            throw new IllegalStateException(
                    "JWT secret must be valid Base64");
        }

        if (decodedSecret.length < 32) {

            throw new IllegalStateException(
                    "JWT secret must contain at least 32 bytes");
        }

        return new SecretKeySpec(
                decodedSecret,
                "HmacSHA256");
    }


    // ==========================================
    // 5. VALIDATE JWT AUDIENCE
    // ==========================================

    private OAuth2TokenValidatorResult validateAudience(
            Jwt jwt) {

        if (jwt.getAudience() != null
                && jwt.getAudience().contains(audience)) {

            return OAuth2TokenValidatorResult.success();
        }

        return validationFailure(
                "Invalid token audience");
    }


    // ==========================================
    // 6. VALIDATE TOKEN LIFETIME
    // ==========================================

    private OAuth2TokenValidatorResult validateLifetime(
            Jwt jwt) {

        Instant issuedAt = jwt.getIssuedAt();

        Instant expiresAt = jwt.getExpiresAt();

        Instant now = Instant.now();


        if (issuedAt == null || expiresAt == null) {

            return validationFailure(
                    "Required token timestamps are missing");
        }


        if (issuedAt.isAfter(now.plusSeconds(30))) {

            return validationFailure(
                    "Invalid token issue time");
        }


        if (!expiresAt.isAfter(issuedAt)) {

            return validationFailure(
                    "Invalid token expiration time");
        }


        if (!expiresAt.isAfter(now)) {

            return validationFailure(
                    "Access token has expired");
        }


        Duration tokenLifetime =
                Duration.between(
                        issuedAt,
                        expiresAt);


        if (tokenLifetime.compareTo(
                Duration.ofSeconds(maxLifetimeSeconds)) > 0) {

            return validationFailure(
                    "Access token lifetime exceeds allowed limit");
        }

        return OAuth2TokenValidatorResult.success();
    }


    // ==========================================
    // 7. VALIDATE APPLICATION CONFIGURATION
    // ==========================================

    private void validateConfiguration() {

        if (jwtSecret == null || jwtSecret.isBlank()) {

            throw new IllegalStateException(
                    "JWT secret is not configured");
        }

        if (issuer == null || issuer.isBlank()) {

            throw new IllegalStateException(
                    "JWT issuer is not configured");
        }

        if (audience == null || audience.isBlank()) {

            throw new IllegalStateException(
                    "JWT audience is not configured");
        }

        if (maxLifetimeSeconds <= 0
                || maxLifetimeSeconds > 3600) {

            throw new IllegalStateException(
                    "Invalid maximum JWT lifetime");
        }
    }


    // ==========================================
    // 8. TOKEN VALIDATION FAILURE
    // ==========================================

    private OAuth2TokenValidatorResult validationFailure(
            String message) {

        OAuth2Error error =
                new OAuth2Error(
                        "invalid_token",
                        message,
                        null);

        return OAuth2TokenValidatorResult.failure(error);
    }

}
