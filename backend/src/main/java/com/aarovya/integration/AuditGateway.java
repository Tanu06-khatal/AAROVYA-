
package com.aarovya.integration;

public interface AuditGateway {

    enum Outcome {

        SUCCESS,

        DENIED,

        FAILURE
    }

    void record(
            Long actorId,
            Long patientId,
            String resourceType,
            Long resourceId,
            String action,
            Outcome outcome,
            String reasonCode);
}
