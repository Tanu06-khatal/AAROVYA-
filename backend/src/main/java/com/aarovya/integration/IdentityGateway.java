
package com.aarovya.integration;

import java.util.Optional;

public interface IdentityGateway {

    boolean userExists(Long userId);

    default Optional<String> findActiveDoctorName(Long userId) { return Optional.empty(); }

    boolean isUserActive(Long userId);

    default boolean hasRole(Long userId, String roleName) { return false; }

    boolean patientExists(Long patientId);

    Optional<Long> findPatientIdByUserId(
            Long userId);

    Optional<Long> findUserIdByPatientId(
            Long patientId);
}
