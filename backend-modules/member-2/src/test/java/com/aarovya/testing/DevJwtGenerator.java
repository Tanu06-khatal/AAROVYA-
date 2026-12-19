
package com.aarovya.testing;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import com.fasterxml.jackson.databind.ObjectMapper;

public class DevJwtGenerator {

    // ==========================================
    // 1. DEVELOPMENT TEST USER CONFIGURATION
    // ==========================================

    private static final long USER_ID = 201L;
    private static final String ROLE = "DOCTOR";
    private static final long EXPIRY_SECONDS = 900;

    // ==========================================
    // 2. MAIN METHOD
    // ==========================================

    public static void main(String[] args) throws Exception {

        String secret = System.getenv("MEMBER2_JWT_SECRET");

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                    "MEMBER2_JWT_SECRET is not configured");
        }

        byte[] secretBytes = Base64.getDecoder().decode(secret);

        if (secretBytes.length < 32) {
            throw new IllegalStateException(
                    "JWT secret must contain at least 32 bytes");
        }

        String issuer = System.getenv().getOrDefault(
                "MEMBER2_JWT_ISSUER",
                "aarovya-member2-dev");

        String audience = System.getenv().getOrDefault(
                "MEMBER2_JWT_AUDIENCE",
                "aarovya-member2");

        long issuedAt = Instant.now().getEpochSecond();
        long expiresAt = issuedAt + EXPIRY_SECONDS;

        // ==========================================
        // 3. JWT HEADER
        // ==========================================

        Map<String, Object> header = Map.of(
                "alg", "HS256",
                "typ", "JWT"
        );

        // ==========================================
        // 4. JWT PAYLOAD
        // ==========================================

        Map<String, Object> payload = Map.of(
                "sub", String.valueOf(USER_ID),
                "userId", USER_ID,
                "roles", List.of(ROLE),
                "iss", issuer,
                "aud", List.of(audience),
                "tokenType", "access",
                "iat", issuedAt,
                "nbf", issuedAt,
                "exp", expiresAt,
                "jti", UUID.randomUUID().toString()
        );

        // ==========================================
        // 5. ENCODE HEADER AND PAYLOAD
        // ==========================================

        ObjectMapper mapper = new ObjectMapper();

        String encodedHeader = encode(
                mapper.writeValueAsBytes(header));

        String encodedPayload = encode(
                mapper.writeValueAsBytes(payload));

        String signingInput =
                encodedHeader + "." + encodedPayload;

        // ==========================================
        // 6. GENERATE HS256 SIGNATURE
        // ==========================================

        Mac mac = Mac.getInstance("HmacSHA256");

        mac.init(new SecretKeySpec(
                secretBytes,
                "HmacSHA256"));

        byte[] signature = mac.doFinal(
                signingInput.getBytes(StandardCharsets.UTF_8));

        String token =
                signingInput + "." + encode(signature);

        // ==========================================
        // 7. DISPLAY GENERATED JWT
        // ==========================================

        System.out.println(
                "========================================");

        System.out.println("AAROVYA MEMBER 2 DEV JWT");
        System.out.println("User ID: " + USER_ID);
        System.out.println("Role: " + ROLE);
        System.out.println("Validity: " + EXPIRY_SECONDS + " seconds");
        System.out.println("Issued At: " + Instant.ofEpochSecond(issuedAt));
        System.out.println("Expires At: " + Instant.ofEpochSecond(expiresAt));

        System.out.println(
                "========================================");

        System.out.println(token);

        System.out.println(
                "========================================");
    }

    // ==========================================
    // 8. BASE64 URL ENCODING
    // ==========================================

    private static String encode(byte[] bytes) {

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }
}
