package com.aarovya.integration;

import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;

import com.aarovya.doctor.repository.DoctorProfileRepository;
import com.aarovya.exception.ConflictException;
import com.aarovya.exception.ForbiddenException;
import com.aarovya.lab.repository.LaboratoryRepository;
import com.aarovya.security.PatientAccessPermission;

/**
 * Explicitly opt-in, synthetic integration fixtures for the API test database.
 * All other identities and professional registrations are denied.
 */
@Configuration
@Profile("api-test & (dev | test) & !prod & !production")
public class ApiTestIntegrationConfig {

    private static final Set<PatientAccessPermission> DOCTOR_PERMISSIONS =
            EnumSet.of(PatientAccessPermission.APPOINTMENT_READ,
                    PatientAccessPermission.APPOINTMENT_MANAGE,
                    PatientAccessPermission.CONSULTATION_READ,
                    PatientAccessPermission.CONSULTATION_PARTICIPATE,
                    PatientAccessPermission.PRESCRIPTION_READ);

    private static final Set<PatientAccessPermission> GUARDIAN_PERMISSIONS =
            EnumSet.allOf(PatientAccessPermission.class);

    @Bean
    @Primary
    PatientAccessGateway apiTestPatientAccessGateway(DevPatientAccessGateway ownership,
            IdentityGateway identity) {
        return new PatientAccessGateway() {
            @Override
            public boolean isPatientOwner(Long userId, Long patientId) {
                return ownership.isPatientOwner(userId, patientId);
            }

            @Override
            public boolean hasGuardianAccess(Long userId, Long patientId,
                    PatientAccessPermission permission) {
                return Long.valueOf(401).equals(userId)
                        && Long.valueOf(1001).equals(patientId)
                        && identity.isUserActive(userId)
                        && identity.patientExists(patientId)
                        && permission != null && GUARDIAN_PERMISSIONS.contains(permission);
            }

            @Override
            public boolean hasDoctorAccess(Long userId, Long patientId,
                    PatientAccessPermission permission) {
                return Long.valueOf(201).equals(userId)
                        && Long.valueOf(1001).equals(patientId)
                        && identity.isUserActive(userId)
                        && identity.patientExists(patientId)
                        && permission != null && DOCTOR_PERMISSIONS.contains(permission);
            }
        };
    }

    @Bean
    @Primary
    VerificationGateway apiTestVerificationGateway(DoctorProfileRepository doctors,
            LaboratoryRepository laboratories) {
        return new VerificationGateway() {
            @Override
            public boolean isDoctorApproved(Long doctorId) {
                return doctors.findById(doctorId)
                        .filter(doctor -> Long.valueOf(201).equals(doctor.getUserId()))
                        .filter(doctor -> "AAROVYA-TEST-DOC-201-001".equals(
                                doctor.getRegistrationNumber()))
                        .filter(doctor -> doctor.getVerificationStatus()
                                == com.aarovya.doctor.enums.VerificationStatus.APPROVED)
                        .isPresent();
            }

            @Override
            public boolean isLaboratoryApproved(Long labId) {
                return laboratories.findById(labId)
                        .filter(lab -> Long.valueOf(301).equals(lab.getOwnerId()))
                        .filter(lab -> "AAROVYA-TEST-LAB-301-001".equals(
                                lab.getRegistrationNumber()))
                        .filter(lab -> lab.getVerificationStatus()
                                == com.aarovya.lab.enums.VerificationStatus.APPROVED)
                        .isPresent();
            }
        };
    }

    @Bean
    @Primary
    MedicalRecordGateway apiTestMedicalRecordGateway(VerificationGateway verification) {
        record Publication(Long patientId, Long labId, Long bookingId, Long resultId,
                Long validatedBy, OffsetDateTime validatedAt, Map<String, Object> data,
                Long previousRecordVersionId) {}
        record Version(Publication publication, long id) {}
        Map<String, Version> versions = new ConcurrentHashMap<>();
        AtomicLong sequence = new AtomicLong(1);
        return (patientId, labId, bookingId, resultId, validatedBy, validatedAt,
                resultData, previousRecordVersionId, idempotencyKey) -> {
            if (!Long.valueOf(1001).equals(patientId)
                    || !Long.valueOf(302).equals(validatedBy)
                    || !verification.isLaboratoryApproved(labId)) {
                throw new ForbiddenException("Synthetic medical record fixture does not match");
            }
            if (idempotencyKey == null || idempotencyKey.isBlank()) {
                throw new ConflictException("Publication idempotency key is required");
            }
            Publication publication = new Publication(patientId, labId, bookingId,
                    resultId, validatedBy, validatedAt,
                    Collections.unmodifiableMap(new LinkedHashMap<>(resultData)),
                    previousRecordVersionId);
            Version version = versions.compute(idempotencyKey, (key, existing) -> {
                if (existing != null && !Objects.equals(existing.publication(), publication)) {
                    throw new ConflictException("Publication idempotency key was reused");
                }
                return existing == null
                        ? new Version(publication, sequence.getAndIncrement()) : existing;
            });
            return version.id();
        };
    }
}
