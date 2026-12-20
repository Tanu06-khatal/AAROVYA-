package com.aarovya.integration;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.aarovya.exception.ServiceUnavailableException;
import com.aarovya.security.PatientAccessPermission;

@Component
@Profile("(!dev & !test) | prod | production")
public class DefaultPatientAccessGateway
        implements PatientAccessGateway {

    @Override
    public boolean isPatientOwner(
            Long userId,
            Long patientId) {

        throw new ServiceUnavailableException(
                "Patient identity integration is unavailable");
    }

    @Override
    public boolean hasGuardianAccess(
            Long guardianUserId,
            Long patientId,
            PatientAccessPermission permission) {

        throw new ServiceUnavailableException(
                "Guardian authorization integration is unavailable");
    }

    @Override
    public boolean hasDoctorAccess(
            Long doctorUserId,
            Long patientId,
            PatientAccessPermission permission) {

        throw new ServiceUnavailableException(
                "Doctor authorization integration is unavailable");
    }
}