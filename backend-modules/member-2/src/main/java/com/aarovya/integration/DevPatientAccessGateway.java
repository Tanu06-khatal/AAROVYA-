package com.aarovya.integration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.aarovya.security.PatientAccessPermission;

import jakarta.annotation.PostConstruct;

@Component
@Profile("(dev | test) & !prod & !production")
public class DevPatientAccessGateway
        implements PatientAccessGateway {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    DevPatientAccessGateway.class);

    private final IdentityGateway identityGateway;

    public DevPatientAccessGateway(
            IdentityGateway identityGateway) {

        this.identityGateway = identityGateway;
    }

    @PostConstruct
    public void initialize() {

        logger.info(
            "DEV PATIENT ACCESS GATEWAY ACTIVATED SUCCESSFULLY");
    }

    // ==========================================
    // 1. PATIENT OWNERSHIP
    // ==========================================

    @Override
    public boolean isPatientOwner(
            Long userId,
            Long patientId) {

        if (userId == null || patientId == null) {
            return false;
        }

        if (!identityGateway.isUserActive(userId)) {
            return false;
        }

        return identityGateway
                .findPatientIdByUserId(userId)
                .map(patientId::equals)
                .orElse(false);
    }

    // ==========================================
    // 2. GUARDIAN ACCESS
    // ==========================================

    @Override
    public boolean hasGuardianAccess(
            Long guardianUserId,
            Long patientId,
            PatientAccessPermission permission) {

        return false;
    }

    // ==========================================
    // 3. DOCTOR ACCESS
    // ==========================================

    @Override
    public boolean hasDoctorAccess(
            Long doctorUserId,
            Long patientId,
            PatientAccessPermission permission) {

        return false;
    }
}