
package com.aarovya.integration;

import java.util.Optional;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.aarovya.exception.ServiceUnavailableException;


@Component
@Profile("(!dev & !test) | prod | production")
public class DefaultIdentityGateway implements IdentityGateway {


    // ==========================================
    // 1. USER EXISTENCE
    // ==========================================

    @Override
    public boolean userExists(Long userId) {

        throw integrationUnavailable();
    }


    // ==========================================
    // 2. ACTIVE USER STATUS
    // ==========================================

    @Override
    public boolean isUserActive(Long userId) {

        throw integrationUnavailable();
    }


    // ==========================================
    // 3. PATIENT EXISTENCE
    // ==========================================

    @Override
    public boolean patientExists(Long patientId) {

        throw integrationUnavailable();
    }


    // ==========================================
    // 4. USER TO PATIENT MAPPING
    // ==========================================

    @Override
    public Optional<Long> findPatientIdByUserId(
            Long userId) {

        throw integrationUnavailable();
    }


    // ==========================================
    // 5. PATIENT TO USER MAPPING
    // ==========================================

    @Override
    public Optional<Long> findUserIdByPatientId(
            Long patientId) {

        throw integrationUnavailable();
    }


    // ==========================================
    // 6. INTEGRATION FAILURE
    // ==========================================

    private ServiceUnavailableException integrationUnavailable() {

        return new ServiceUnavailableException(
                "Identity service integration is unavailable");
    }

}
