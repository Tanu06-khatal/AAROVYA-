package com.aarovya.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.aarovya.ai.controller.AiOwnerAuthorizationController;
import com.aarovya.ai.dto.internal.AiSourceManifest;
import com.aarovya.ai.entity.AiConversation;
import com.aarovya.ai.enums.AiConversationStatus;
import com.aarovya.ai.repository.AiConversationRepository;
import com.aarovya.ai.service.TextChatAuthorization;
import com.aarovya.dao.AuthSessionDao;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;

class TextChatAuthorizationTests {
    @AfterEach
    void clearRequest() {
        RequestContextHolder.resetRequestAttributes();
    }

    @Test
    @SuppressWarnings("unchecked")
    void requestIsAuthorizedOnlyWhileLiveAndStopsOnSessionRevocation() {
        var request = new MockHttpServletRequest();
        request.setAttribute("aarovyaAuthenticatedSessionId", 8L);
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

        var conversations = mock(AiConversationRepository.class);
        when(conversations.findById(7L)).thenReturn(Optional.of(new AiConversation(
                7L, 5L, 3L, "Synthetic", "en", AiConversationStatus.ACTIVE, OffsetDateTime.now())));
        var sessions = mock(AuthSessionDao.class);
        var provider = (ObjectProvider<RecordIntegration>) mock(ObjectProvider.class);
        var integration = mock(RecordIntegration.class);
        when(provider.getIfAvailable()).thenReturn(integration);
        when(integration.mayAccessPatient(3L, 5L, RecordPermission.AI_PATIENT_SCOPE)).thenReturn(true);
        when(sessions.existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(
                eq(8L), eq(3L), any(OffsetDateTime.class))).thenReturn(true, false);

        var authorization = new TextChatAuthorization(conversations, sessions, provider);
        String signature = "A".repeat(43);
        String secret = "synthetic-service-secret-long-enough";
        var controller = new AiOwnerAuthorizationController(authorization, secret);
        var body = new AiOwnerAuthorizationController.AuthorizationRequest(signature);
        var manifest = new AiSourceManifest("5", List.of(), OffsetDateTime.now().plusMinutes(1).toString(),
                "test", "aarovya-ai", "CHAT:7:test", List.of(), signature);
        assertFalse(authorization.permits(signature));
        assertEquals(403, assertThrows(RecordException.class, () -> authorization.duringChat(3L, 7L, manifest, () -> {
            assertEquals(403, controller.authorize("wrong", body).getStatusCode().value());
            assertEquals(204, controller.authorize(secret, body).getStatusCode().value());
            return "Synthetic reply";
        })).getStatus().value());
        assertFalse(authorization.permits(signature));
    }
}
