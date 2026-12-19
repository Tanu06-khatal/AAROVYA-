
package com.aarovya.integration;

import java.util.Map;
import java.util.Optional;
import java.util.Set;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.aarovya.security.UserRole;


@Component
@Profile("(dev | test) & !prod & !production")
public class DevIdentityGateway implements IdentityGateway {


    // ==========================================
    // 1. DEVELOPMENT USER IDENTITIES
    // ==========================================

    private static final Map<Long, UserRole> USERS =
            Map.ofEntries(

                    Map.entry(101L, UserRole.PATIENT),
                    Map.entry(102L, UserRole.PATIENT),
                    Map.entry(103L, UserRole.PATIENT),

                    Map.entry(201L, UserRole.DOCTOR),
                    Map.entry(202L, UserRole.DOCTOR),

                    Map.entry(301L, UserRole.LABORATORY),
                    Map.entry(302L, UserRole.LABORATORY),
                    Map.entry(303L, UserRole.LABORATORY),

                    Map.entry(401L, UserRole.GUARDIAN),

                    Map.entry(501L, UserRole.ADMIN)
            );


    // ==========================================
    // 2. INACTIVE USER ACCOUNTS
    // ==========================================

    private static final Set<Long> INACTIVE_USERS =
            Set.of(103L);


    // ==========================================
    // 3. USER TO PATIENT MAPPING
    // ==========================================

    private static final Map<Long, Long> USER_PATIENT_MAP =
            Map.of(

                    101L, 1001L,

                    102L, 1002L,

                    103L, 1003L
            );


    // ==========================================
    // 4. PATIENT TO USER MAPPING
    // ==========================================

    private static final Map<Long, Long> PATIENT_USER_MAP =
            Map.of(

                    1001L, 101L,

                    1002L, 102L,

                    1003L, 103L
            );


    // ==========================================
    // 5. CHECK USER EXISTENCE
    // ==========================================

    @Override
    public boolean userExists(Long userId) {

        if (userId == null || userId <= 0) {

            return false;
        }

        return USERS.containsKey(userId);
    }


    // ==========================================
    // 6. CHECK ACTIVE USER STATUS
    // ==========================================

    @Override
    public boolean isUserActive(Long userId) {

        if (!userExists(userId)) {

            return false;
        }

        return !INACTIVE_USERS.contains(userId);
    }


    // ==========================================
    // 7. CHECK PATIENT EXISTENCE
    // ==========================================

    @Override
    public boolean patientExists(Long patientId) {

        if (patientId == null || patientId <= 0) {

            return false;
        }

        return PATIENT_USER_MAP.containsKey(patientId);
    }


    // ==========================================
    // 8. FIND PATIENT ID BY USER ID
    // ==========================================

    @Override
    public Optional<Long> findPatientIdByUserId(
            Long userId) {

        if (!userExists(userId)) {

            return Optional.empty();
        }

        return Optional.ofNullable(
                USER_PATIENT_MAP.get(userId));
    }


    // ==========================================
    // 9. FIND USER ID BY PATIENT ID
    // ==========================================

    @Override
    public Optional<Long> findUserIdByPatientId(
            Long patientId) {

        if (!patientExists(patientId)) {

            return Optional.empty();
        }

        return Optional.ofNullable(
                PATIENT_USER_MAP.get(patientId));
    }


    // ==========================================
    // 10. RESOLVE TRUSTED DEVELOPMENT ROLE
    // ==========================================

    public Optional<UserRole> findUserRole(Long userId) {

        if (!userExists(userId)) {

            return Optional.empty();
        }

        return Optional.ofNullable(
                USERS.get(userId));
    }

}
