package com.aarovya.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

import com.aarovya.security.PatientAccessPermission;
import com.aarovya.exception.ConflictException;

class ApiTestIntegrationConfigTest {
    @Test
    void productionProfileCannotActivateDevelopmentFixtures() {
        try (var context = new AnnotationConfigApplicationContext()) {
            context.getEnvironment().setActiveProfiles("dev", "api-test", "production");
            context.register(ApiTestIntegrationConfig.class);
            context.refresh();
            assertThat(context.getBeansOfType(PatientAccessGateway.class)).isEmpty();
            assertThat(context.getBeansOfType(VerificationGateway.class)).isEmpty();
            assertThat(context.getBeansOfType(MedicalRecordGateway.class)).isEmpty();
        }
    }

    @Test
    void grantsOnlyNamedSyntheticActorsAndPatient() {
        IdentityGateway identity = mock(IdentityGateway.class);
        when(identity.isUserActive(201L)).thenReturn(true);
        when(identity.isUserActive(401L)).thenReturn(true);
        when(identity.patientExists(1001L)).thenReturn(true);
        PatientAccessGateway gate = new ApiTestIntegrationConfig()
                .apiTestPatientAccessGateway(mock(DevPatientAccessGateway.class), identity);
        assertThat(gate.hasDoctorAccess(201L, 1001L,
                PatientAccessPermission.CONSULTATION_PARTICIPATE)).isTrue();
        assertThat(gate.hasDoctorAccess(201L, 1001L,
                PatientAccessPermission.PAYMENT_INITIATE)).isFalse();
        assertThat(gate.hasDoctorAccess(201L, 1002L,
                PatientAccessPermission.CONSULTATION_PARTICIPATE)).isFalse();
        assertThat(gate.hasGuardianAccess(401L, 1001L,
                PatientAccessPermission.MEDICATION_MANAGE)).isTrue();
        assertThat(gate.hasGuardianAccess(401L, 1002L,
                PatientAccessPermission.MEDICATION_MANAGE)).isFalse();
    }

    @Test
    void acceptsNullableResultFieldAndRetainsPublicationIdempotency() {
        VerificationGateway verification = mock(VerificationGateway.class);
        when(verification.isLaboratoryApproved(1L)).thenReturn(true);
        MedicalRecordGateway gateway = new ApiTestIntegrationConfig()
                .apiTestMedicalRecordGateway(verification);
        Map<String, Object> result = new HashMap<>();
        result.put("optionalFinding", null);
        OffsetDateTime validatedAt = OffsetDateTime.now();
        Long version = gateway.publishLabResult(1001L, 1L, 1L, 1L, 302L,
                validatedAt, result, null, "fixture-key");
        assertThat(gateway.publishLabResult(1001L, 1L, 1L, 1L, 302L,
                validatedAt, result, null, "fixture-key")).isEqualTo(version);
        result.put("optionalFinding", "changed");
        assertThatThrownBy(() -> gateway.publishLabResult(1001L, 1L, 1L, 1L, 302L,
                validatedAt, result, null, "fixture-key"))
                .isInstanceOf(ConflictException.class);
    }
}
