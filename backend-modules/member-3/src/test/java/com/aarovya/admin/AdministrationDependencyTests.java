package com.aarovya.admin;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.aarovya.admin.dto.request.ComplaintRequest;
import com.aarovya.admin.dto.request.VerificationRequest;
import com.aarovya.admin.integration.ProfessionalVerificationIntegration;
import com.aarovya.admin.repository.ComplaintRepository;
import com.aarovya.admin.repository.VerificationRepository;
import com.aarovya.admin.service.AdminAuthorization;
import com.aarovya.admin.service.AdminService;
import com.aarovya.admin.service.ComplaintService;
import com.aarovya.admin.service.VerificationService;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.storage.PrivateFileStorage;

class AdministrationDependencyTests {

    @Test
    void missingSharedAuthenticationPreventsComplaintPersistence() {
        ComplaintRepository complaints = mock(ComplaintRepository.class);
        ComplaintService service = new ComplaintService(complaints, new AdminAuthorization(Optional.empty()));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class, () -> service.submit(
                new ComplaintRequest("Synthetic", "Synthetic complaint"), "missing")).getStatus());
        verifyNoInteractions(complaints);
    }

    @Test
    void missingScannerRejectsEvidenceBeforeStorage() {
        VerificationRepository verifications = mock(VerificationRepository.class);
        PrivateFileStorage storage = mock(PrivateFileStorage.class);
        AdminAuthorization authorization = mock(AdminAuthorization.class);
        ProfessionalVerificationIntegration professionals = mock(ProfessionalVerificationIntegration.class);
        when(authorization.currentActor()).thenReturn(2L);
        when(authorization.maySubmitVerification(2L, 1L, null)).thenReturn(true);
        when(professionals.lockOwnerId(1L, null)).thenReturn(2L);
        when(professionals.isEligibleToApply(1L, null)).thenReturn(true);
        VerificationService service = new VerificationService(verifications, authorization, Optional.of(professionals),
                storage, Optional.empty());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.submit(new VerificationRequest(1L, null), null, "scanner" )).getStatus());
        verifyNoInteractions(storage);
        verify(verifications, never()).saveAndFlush(any());
    }

    @Test
    void missingProfessionalIntegrationPreventsEvidenceStorage() {
        VerificationRepository verifications = mock(VerificationRepository.class);
        PrivateFileStorage storage = mock(PrivateFileStorage.class);
        AdminAuthorization authorization = mock(AdminAuthorization.class);
        when(authorization.currentActor()).thenReturn(2L);
        when(authorization.maySubmitVerification(2L, 1L, null)).thenReturn(true);
        VerificationService service = new VerificationService(verifications, authorization, Optional.empty(), storage, Optional.empty());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.submit(new VerificationRequest(1L, null), null, "professional" )).getStatus());
        verifyNoInteractions(storage, verifications);
    }

    @Test
    void missingSharedDashboardDataFailsClosedWithoutInventingCounts() {
        VerificationRepository verifications = mock(VerificationRepository.class);
        ComplaintRepository complaints = mock(ComplaintRepository.class);
        AdminAuthorization authorization = mock(AdminAuthorization.class);
        when(authorization.currentActor()).thenReturn(3L);
        AdminService service = new AdminService(authorization, Optional.empty(), verifications, complaints);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class, () -> service.dashboard("missing")).getStatus());
        verifyNoInteractions(verifications, complaints);
    }
}
