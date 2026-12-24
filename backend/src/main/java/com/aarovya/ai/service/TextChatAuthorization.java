package com.aarovya.ai.service;

import java.time.OffsetDateTime;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.aarovya.ai.client.AiClient;
import com.aarovya.ai.dto.internal.AiSourceManifest;
import com.aarovya.ai.enums.AiConversationStatus;
import com.aarovya.ai.repository.AiConversationRepository;
import com.aarovya.dao.AuthSessionDao;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;

@Component
public class TextChatAuthorization {
    private record ActiveChat(Long actorId, Long sessionId, Long conversationId, Long patientId,
            OffsetDateTime expiresAt) {}

    private final ConcurrentHashMap<String, ActiveChat> activeChats = new ConcurrentHashMap<>();
    private final AiConversationRepository conversations;
    private final AuthSessionDao sessions;
    private final ObjectProvider<RecordIntegration> authorization;

    public TextChatAuthorization(AiConversationRepository conversations, AuthSessionDao sessions,
            ObjectProvider<RecordIntegration> authorization) {
        this.conversations = conversations;
        this.sessions = sessions;
        this.authorization = authorization;
    }

    public <T> T duringChat(Long actorId, Long conversationId, AiSourceManifest manifest, Supplier<T> operation) {
        if (!manifest.getRecordVersionIds().isEmpty()) return operation.get();
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes)
                || !(attributes.getRequest().getAttribute("aarovyaAuthenticatedSessionId") instanceof Long sessionId)) {
            throw AiClient.unavailable();
        }
        var chat = new ActiveChat(actorId, sessionId, conversationId, Long.valueOf(manifest.getPatientId()),
                OffsetDateTime.parse(manifest.getExpiresAt()));
        String signature = manifest.getSignature();
        if (activeChats.putIfAbsent(signature, chat) != null) throw AiClient.unavailable();
        try {
            T result = operation.get();
            if (!permits(signature)) {
                throw new RecordException(HttpStatus.FORBIDDEN, "AI_ACCESS_DENIED", "AI access is denied.");
            }
            return result;
        } finally {
            activeChats.remove(signature, chat);
        }
    }

    public boolean permits(String signature) {
        ActiveChat chat = activeChats.get(signature);
        if (chat == null || !chat.expiresAt().isAfter(OffsetDateTime.now())) return false;
        if (!sessions.existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(
                chat.sessionId(), chat.actorId(), OffsetDateTime.now())) return false;
        RecordIntegration access = authorization.getIfAvailable();
        if (access == null || !access.mayAccessPatient(chat.actorId(), chat.patientId(), RecordPermission.AI_PATIENT_SCOPE)) {
            return false;
        }
        return conversations.findById(chat.conversationId())
                .filter(conversation -> chat.actorId().equals(conversation.getCreatedBy()))
                .filter(conversation -> chat.patientId().equals(conversation.getPatientId()))
                .filter(conversation -> conversation.getStatus() == AiConversationStatus.ACTIVE).isPresent();
    }
}
