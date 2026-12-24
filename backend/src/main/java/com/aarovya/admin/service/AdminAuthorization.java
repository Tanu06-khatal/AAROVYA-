package com.aarovya.admin.service;

import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.aarovya.admin.enums.AdminPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;

@Component
public class AdminAuthorization {

    private final Optional<RecordIntegration> integration;

    public AdminAuthorization(Optional<RecordIntegration> integration) {
        this.integration = integration;
    }

    public Long currentActor() {
        Long actor = shared().currentUserId();
        if (actor == null || actor <= 0) {
            throw new RecordException(HttpStatus.UNAUTHORIZED, "AUTHENTICATION_REQUIRED", "Authentication required.");
        }
        return actor;
    }

    public void requireAdmin(Long actor, AdminPermission permission, String resourceType, Long resourceId, String requestId) {
        if (!shared().hasCurrentMfa(actor)) {
            audit(actor, resourceType, resourceId, permission.name(), "DENIED", "MFA required", requestId);
            throw new RecordException(HttpStatus.FORBIDDEN, "MFA_REQUIRED", "Multi-factor authentication is required.");
        }
        if (!mayAdminister(actor, permission, resourceId)) {
            audit(actor, resourceType, resourceId, permission.name(), "DENIED", "Access denied", requestId);
            throw new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied.");
        }
    }

    public boolean mayAdminister(Long actor, AdminPermission permission, Long resourceId) {
        return shared().mayAdminister(actor, permission, resourceId);
    }

    public boolean maySubmitVerification(Long actor, Long doctorId, Long labId) {
        return shared().maySubmitVerification(actor, doctorId, labId);
    }

    public void audit(Long actor, String resourceType, Long resourceId, String action, String outcome, String reason,
            String requestId) {
        shared().audit(actor, null, resourceType, resourceId, action, outcome, reason, requestId);
    }

    private RecordIntegration shared() {
        return integration.orElseThrow(() -> new RecordException(HttpStatus.SERVICE_UNAVAILABLE,
                "DEPENDENCY_UNAVAILABLE", "Shared administration authorization and audit services are unavailable."));
    }
}
