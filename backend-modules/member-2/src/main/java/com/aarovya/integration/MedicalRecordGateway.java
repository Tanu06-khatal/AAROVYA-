
package com.aarovya.integration;

import java.time.OffsetDateTime;
import java.util.Map;

public interface MedicalRecordGateway {

    Long publishLabResult(
            Long patientId,
            Long labId,
            Long bookingId,
            Long resultId,
            Long validatedBy,
            OffsetDateTime validatedAt,
            Map<String, Object> resultData,
            Long previousRecordVersionId,
            String idempotencyKey);
}
