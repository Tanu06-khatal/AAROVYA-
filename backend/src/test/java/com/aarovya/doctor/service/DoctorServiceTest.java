package com.aarovya.doctor.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.aarovya.doctor.dto.DoctorProfileRequest;
import com.aarovya.doctor.enums.VerificationStatus;
import com.aarovya.doctor.repository.DoctorProfileRepository;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.integration.AuditGateway;
import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.CurrentUserService;
import com.aarovya.security.UserRole;

class DoctorServiceTest {
    private final DoctorProfileRepository profiles = mock(DoctorProfileRepository.class);
    private final CurrentUserService users = mock(CurrentUserService.class);
    private final IdentityGateway identity = mock(IdentityGateway.class);
    private final AuditGateway audit = mock(AuditGateway.class);
    private final DoctorService service = new DoctorService(profiles, users,
            mock(AuthorizationService.class), identity, mock(VerificationGateway.class), audit);
    private final DoctorProfileRequest request = new DoctorProfileRequest(
            "Synthetic", "Synthetic qualification", "TEST-REG", 0, BigDecimal.ZERO);

    @BeforeEach
    void activeDoctor() {
        when(users.getCurrentUserId()).thenReturn(201L);
        when(identity.isUserActive(201L)).thenReturn(true);
    }

    @Test
    void inactiveIdentityCannotCreateProfile() {
        when(identity.isUserActive(201L)).thenReturn(false);
        assertThatThrownBy(() -> service.createDoctorProfile(request))
                .isInstanceOf(ForbiddenException.class);
        verify(profiles, never()).saveAndFlush(any());
    }

    @Test
    void duplicateRegistrationCannotCreateProfile() {
        when(profiles.existsByRegistrationNumber("TEST-REG")).thenReturn(true);
        assertThatThrownBy(() -> service.createDoctorProfile(request))
                .isInstanceOf(ConflictException.class);
        verify(profiles, never()).saveAndFlush(any());
    }

    @Test
    void createsPendingProfileWithTrustedUser() {
        when(profiles.saveAndFlush(any())).thenAnswer(invocation -> invocation.getArgument(0));
        assertThat(service.createDoctorProfile(request).getVerificationStatus())
                .isEqualTo(VerificationStatus.PENDING);
        verify(users).requireRole(UserRole.DOCTOR);
        verify(profiles).saveAndFlush(any());
    }
}
