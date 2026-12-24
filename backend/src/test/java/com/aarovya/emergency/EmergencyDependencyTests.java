package com.aarovya.emergency;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.OffsetDateTime;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.aarovya.emergency.dto.request.QrCreateRequest;
import com.aarovya.emergency.entity.EmergencyProfile;
import com.aarovya.emergency.entity.EmergencyQrToken;
import com.aarovya.emergency.enums.EmergencyQrStatus;
import com.aarovya.emergency.qr.EmergencyQrCodec;
import com.aarovya.emergency.repository.EmergencyProfileRepository;
import com.aarovya.emergency.repository.EmergencyQrTokenRepository;
import com.aarovya.emergency.service.EmergencyAuthorization;
import com.aarovya.emergency.service.EmergencyProfileService;
import com.aarovya.emergency.service.EmergencyQrService;
import com.aarovya.record.exception.RecordException;

class EmergencyDependencyTests {

    private final EmergencyProfileRepository profiles = mock(EmergencyProfileRepository.class);
    private final EmergencyQrTokenRepository tokens = mock(EmergencyQrTokenRepository.class);
    private final EmergencyQrCodec codec = mock(EmergencyQrCodec.class);

    @Test
    void missingSharedAuthorizationDeniesProfileReadBeforeDatabaseLookup() {
        EmergencyProfileService service = new EmergencyProfileService(profiles, new EmergencyAuthorization(Optional.empty()));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.getProfile(1L, "missing")).getStatus());
        verifyNoInteractions(profiles);
    }

    @Test
    void missingQrLifetimePolicyDeniesGeneration() {
        EmergencyQrService service = service("");
        when(profiles.findByPatientIdForUpdate(1L)).thenReturn(Optional.of(profile()));
        RecordException error = assertThrows(RecordException.class,
                () -> service.createQr(1L, request(), "missing-policy"));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, error.getStatus());
        assertEquals("QR_POLICY_UNAVAILABLE", error.getCode());
        verifyNoInteractions(tokens, codec);
    }

    @Test
    void missingGrantRevocationPreventsTokenRotation() {
        EmergencyQrService service = service("PT2H");
        EmergencyQrToken token = activeToken();
        when(profiles.findByPatientIdForUpdate(1L)).thenReturn(Optional.of(profile()));
        when(tokens.findByEmergencyProfileIdAndStatus(5L, EmergencyQrStatus.ACTIVE)).thenReturn(Optional.of(token));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.createQr(1L, request(), "missing-grants")).getStatus());
        assertEquals(EmergencyQrStatus.ACTIVE, token.getStatus());
        verify(tokens, never()).saveAndFlush(any());
        verifyNoInteractions(codec);
    }

    @Test
    void missingGrantRevocationPreventsIncompleteExplicitRevocation() {
        EmergencyQrService service = service("PT2H");
        EmergencyQrToken token = activeToken();
        when(tokens.findProfileIdByQrId(8L)).thenReturn(Optional.of(5L));
        when(profiles.findByIdForUpdate(5L)).thenReturn(Optional.of(profile()));
        when(tokens.findById(8L)).thenReturn(Optional.of(token));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.revokeQr(8L, "missing-grants")).getStatus());
        assertEquals(EmergencyQrStatus.ACTIVE, token.getStatus());
        assertNull(token.getRevokedAt());
        verify(tokens, never()).saveAndFlush(any());
    }

    private EmergencyQrService service(String maximumLifetime) {
        EmergencyAuthorization authorization = mock(EmergencyAuthorization.class);
        when(authorization.currentActor()).thenReturn(1L);
        return new EmergencyQrService(profiles, tokens, authorization, codec, Optional.empty(), maximumLifetime);
    }

    private EmergencyProfile profile() {
        EmergencyProfile profile = new EmergencyProfile();
        profile.setEmergencyProfileId(5L);
        profile.setPatientId(1L);
        return profile;
    }

    private EmergencyQrToken activeToken() {
        EmergencyQrToken token = new EmergencyQrToken(5L, "synthetic-hash", OffsetDateTime.now(),
                OffsetDateTime.now().plusHours(1), EmergencyQrStatus.ACTIVE);
        token.setQrId(8L);
        return token;
    }

    private QrCreateRequest request() {
        return new QrCreateRequest(OffsetDateTime.now().plusMinutes(30));
    }
}
