package com.aarovya.ai.integration;

import java.nio.file.Path;
import java.time.OffsetDateTime;

/** Shared secure file transfer adapter. References must be opaque, scoped and short-lived. Redemption must verify service identity, binding, expiry and current source authorization. */
public interface AiSourceHandoff {
    String prepareScopedReference(Long patientId, Long versionId, Path privateFile, OffsetDateTime expiresAt,
            String binding);
}

