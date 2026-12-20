package com.aarovya.integration;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("local-test & (dev | test) & !prod & !production")
public class LocalVerificationGateway
        implements VerificationGateway {

    @Override
    public boolean isDoctorApproved(Long doctorId) {
        return Long.valueOf(8L).equals(doctorId);
    }

    @Override
    public boolean isLaboratoryApproved(Long labId) {
        return false;
    }
}
