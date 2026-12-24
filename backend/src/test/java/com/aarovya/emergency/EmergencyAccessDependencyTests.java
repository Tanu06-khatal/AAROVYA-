package com.aarovya.emergency;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.aarovya.emergency.dto.request.EmergencyAccessRequestDto;
import com.aarovya.emergency.qr.EmergencyQrCodec;
import com.aarovya.emergency.repository.EmergencyAccessGrantRepository;
import com.aarovya.emergency.repository.EmergencyAccessRequestRepository;
import com.aarovya.emergency.repository.EmergencyProfileRepository;
import com.aarovya.emergency.repository.EmergencyQrTokenRepository;
import com.aarovya.emergency.service.EmergencyAccessService;
import com.aarovya.emergency.service.EmergencyAuthorization;
import com.aarovya.record.exception.RecordException;

class EmergencyAccessDependencyTests {

    @Test
    void missingSharedAuthenticationFailsClosedWithoutLookingUpQr() {
        EmergencyAccessRequestRepository requests = mock(EmergencyAccessRequestRepository.class);
        EmergencyAccessGrantRepository grants = mock(EmergencyAccessGrantRepository.class);
        EmergencyQrTokenRepository tokens = mock(EmergencyQrTokenRepository.class);
        EmergencyProfileRepository profiles = mock(EmergencyProfileRepository.class);
        EmergencyQrCodec codec = mock(EmergencyQrCodec.class);
        EmergencyAccessService service = new EmergencyAccessService(requests, grants, tokens, profiles,
                new EmergencyAuthorization(Optional.empty()), codec, "PT15M");

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class, () -> service.requestAccess(
                new EmergencyAccessRequestDto("synthetic", "Synthetic emergency"), "missing-integration")).getStatus());
        verifyNoInteractions(requests, grants, tokens, profiles, codec);
    }
}
