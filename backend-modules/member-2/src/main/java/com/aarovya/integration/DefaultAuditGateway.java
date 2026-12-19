
package com.aarovya.integration;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.aarovya.exception.ServiceUnavailableException;

@Component
@Profile("(!dev & !test) | prod | production")
public class DefaultAuditGateway implements AuditGateway {

    @Override
    public void record(
            Long actorId,
            Long patientId,
            String resourceType,
            Long resourceId,
            String action,
            Outcome outcome,
            String reasonCode) {

        throw new ServiceUnavailableException(
                "Audit integration is unavailable");
    }
}
