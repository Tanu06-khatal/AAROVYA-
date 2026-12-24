package com.aarovya.ai.service;

import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import com.aarovya.ai.client.AiClient;
import com.aarovya.ai.dto.internal.*;
import com.aarovya.ai.integration.AiSourceHandoff;
import com.aarovya.record.entity.RecordVersion;
import com.aarovya.record.storage.PrivateFileStorage;

@Component
public class AiSourceManifestService {
    private final ObjectProvider<AiSourceHandoff> handoff;
    private final PrivateFileStorage storage;
    private final String secret;
    private final int ttlSeconds;

    public AiSourceManifestService(ObjectProvider<AiSourceHandoff> handoff, PrivateFileStorage storage,
            @Value("${aarovya.ai.manifest-secret}") String secret,
            @Value("${aarovya.ai.manifest-ttl-seconds}") int ttlSeconds) {
        this.handoff = handoff;
        this.storage = storage;
        this.secret = secret;
        this.ttlSeconds = ttlSeconds;
    }

    public void ensureConfigured() {
        ensureSigningConfigured();
        if (handoff.getIfAvailable() == null) throw AiClient.unavailable();
    }

    private void ensureSigningConfigured() {
        if (secret.getBytes(StandardCharsets.UTF_8).length < 32 || ttlSeconds < 1 || ttlSeconds > 300) {
            throw AiClient.unavailable();
        }
    }

    public AiSourceManifest create(Long patientId, List<RecordVersion> sources, String requestId, String binding) {
        ensureSigningConfigured();
        AiSourceHandoff sourceHandoff = sources.isEmpty() ? null : handoff.getIfAvailable();
        if (!sources.isEmpty() && sourceHandoff == null) throw AiClient.unavailable();
        OffsetDateTime expiry = OffsetDateTime.now(ZoneOffset.UTC).plusSeconds(ttlSeconds);
        List<String> ids = new ArrayList<>();
        List<AiFileReference> refs = new ArrayList<>();
        String audience = "aarovya-ai";
        StringBuilder canonical = new StringBuilder(String.join("\n", audience, binding, patientId.toString(),
                requestId, expiry.toString()));
        for (RecordVersion source : sources) {
            String id = source.getRecordVersionId().toString();
            String reference;
            try {
                reference = sourceHandoff.prepareScopedReference(patientId, source.getRecordVersionId(),
                        storage.getVerifiedPath(source.getStorageKey(), source.getFileSize(), source.getChecksum()), expiry, binding);
            } catch (RuntimeException ex) {
                throw AiClient.unavailable();
            }
            if (reference == null || !reference.matches("[A-Za-z0-9_-]{8,256}")
                    || reference.equals(source.getStorageKey())) throw AiClient.unavailable();
            ids.add(id);
            refs.add(new AiFileReference(id, reference));
            canonical.append("\n").append(id).append(":").append(reference);
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String signature = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(canonical.toString().getBytes(StandardCharsets.UTF_8)));
            return new AiSourceManifest(patientId.toString(), ids, expiry.toString(), requestId, audience,
                    binding, refs, signature);
        } catch (java.security.GeneralSecurityException ex) {
            throw AiClient.unavailable();
        }
    }
}
