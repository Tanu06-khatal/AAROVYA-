
package com.aarovya.integration;

import java.time.OffsetDateTime;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.aarovya.exception.ServiceUnavailableException;

@Component
public class DefaultMedicalRecordGateway
        implements MedicalRecordGateway {

    @Override
    public Long publishLabResult(
            Long patientId,
            Long labId,
            Long bookingId,
            Long resultId,
            Long validatedBy,
            OffsetDateTime validatedAt,
            Map<String, Object> resultData,
            Long previousRecordVersionId,
            String idempotencyKey) {

        throw new ServiceUnavailableException(
                "Medical record integration is unavailable");
    }
}
