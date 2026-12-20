package com.aarovya.integration;

import org.springframework.stereotype.Component;
import org.springframework.context.annotation.Profile;

import com.aarovya.exception.ServiceUnavailableException;

@Component
@Profile("!local-test | (!dev & !test) | prod | production")
public class DefaultVerificationGateway
        implements VerificationGateway {

    @Override
    public boolean isDoctorApproved(Long doctorId) {

        throw new ServiceUnavailableException(
                "Doctor verification integration is unavailable");
    }

    @Override
    public boolean isLaboratoryApproved(Long labId) {

        throw new ServiceUnavailableException(
                "Laboratory verification integration is unavailable");
    }
}
