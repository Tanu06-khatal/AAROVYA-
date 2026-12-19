
package com.aarovya.integration;

import java.util.Optional;

public interface IdentityGateway {

    boolean userExists(Long userId);

    boolean isUserActive(Long userId);

    boolean patientExists(Long patientId);

    Optional<Long> findPatientIdByUserId(
            Long userId);

    Optional<Long> findUserIdByPatientId(
            Long patientId);
}
