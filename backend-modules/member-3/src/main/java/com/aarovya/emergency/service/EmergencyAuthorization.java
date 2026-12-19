package com.aarovya.emergency.service;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.aarovya.record.enums.RecordPermission;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;

@Component
public class EmergencyAuthorization {

    private final Optional<RecordIntegration> integration;

    public EmergencyAuthorization(Optional<RecordIntegration> integration) {
        this.integration = integration;
    }

    public Long currentActor() {
        Long actor = shared().currentUserId();
        if (actor == null || actor <= 0) {
            throw new RecordException(HttpStatus.UNAUTHORIZED, "AUTHENTICATION_REQUIRED", "Authentication required.");
        }
        return actor;
    }

    public void requirePatientAccess(Long actor, Long patientId, String resourceType, Long resourceId,
            RecordPermission permission, String requestId) {
        if (!shared().mayAccessPatient(actor, patientId, permission)) {
            audit(actor, patientId, resourceType, resourceId, permission.name(), "DENIED", "Access denied", requestId);
            throw new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied.");
        }
    }

    public void audit(Long actor, Long patientId, String resourceType, Long resourceId, String action,
            String outcome, String reason, String requestId) {
        shared().audit(actor, patientId, resourceType, resourceId, action, outcome, reason, requestId);
    }

    public boolean isActiveVerifiedDoctor(Long userId) {
        return shared().isActiveVerifiedDoctor(userId);
    }

    public boolean hasCurrentMfa(Long actorId) {
        return shared().hasCurrentMfa(actorId);
    }

    public Page<AuditLogResponse> findEmergencyAccessHistory(Long actorId, Long patientId, Pageable pageable) {
        return shared().findEmergencyAccessHistory(actorId, patientId, pageable);
    }

    private RecordIntegration shared() {
        return integration.orElseThrow(() -> new RecordException(HttpStatus.SERVICE_UNAVAILABLE,
                "DEPENDENCY_UNAVAILABLE", "Shared emergency authorization and audit services are unavailable."));
    }
}
