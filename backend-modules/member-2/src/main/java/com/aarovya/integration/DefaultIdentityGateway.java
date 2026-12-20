package com.aarovya.integration;

import java.util.Optional;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.aarovya.exception.ServiceUnavailableException;

@Component
@Profile("(!dev & !test) | prod | production")
public class DefaultIdentityGateway implements IdentityGateway {

    @Override
    public boolean userExists(Long userId) {
        throw integrationUnavailable();
    }

    @Override
    public boolean isUserActive(Long userId) {
        throw integrationUnavailable();
    }

    @Override
    public boolean patientExists(Long patientId) {
        throw integrationUnavailable();
    }

    @Override
    public Optional<Long> findPatientIdByUserId(Long userId) {
        throw integrationUnavailable();
    }

    @Override
    public Optional<Long> findUserIdByPatientId(Long patientId) {
        throw integrationUnavailable();
    }

    private ServiceUnavailableException integrationUnavailable() {
        return new ServiceUnavailableException(
                "Identity service integration is unavailable");
    }
}