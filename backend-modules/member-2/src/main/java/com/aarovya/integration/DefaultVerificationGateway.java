
package com.aarovya.integration;

import org.springframework.stereotype.Component;

import com.aarovya.exception.ServiceUnavailableException;

@Component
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
