package com.aarovya.ai.controller;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.ai.service.TextChatAuthorization;

@RestController
public class AiOwnerAuthorizationController {
    public static final String PATH = "/internal/ai/chat/authorization";
    private final TextChatAuthorization authorization;
    private final byte[] secret;

    public AiOwnerAuthorizationController(TextChatAuthorization authorization,
            @Value("${aarovya.ai.service-secret}") String secret) {
        this.authorization = authorization;
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
    }

    @PostMapping(PATH)
    public ResponseEntity<Void> authorize(
            @RequestHeader(value = "X-Aarovya-AI-Service", required = false) String credential,
            @RequestBody AuthorizationRequest request) {
        if (secret.length < 32) return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
        if (credential == null || !MessageDigest.isEqual(secret, credential.getBytes(StandardCharsets.UTF_8))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        if (request.signature() == null || !request.signature().matches("[A-Za-z0-9_-]{43}")
                || !authorization.permits(request.signature())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.noContent().build();
    }

    public record AuthorizationRequest(String signature) {}
}
