package com.aarovya.emergency;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.OffsetDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.aarovya.emergency.controller.EmergencyProfileController;
import com.aarovya.emergency.controller.EmergencyQrController;
import com.aarovya.emergency.dto.response.EmergencyProfileResponse;
import com.aarovya.emergency.dto.response.QrResponse;
import com.aarovya.emergency.service.EmergencyProfileService;
import com.aarovya.emergency.service.EmergencyQrService;
import com.aarovya.record.controller.RecordExceptionHandler;
import com.aarovya.record.exception.RecordException;

/** Isolated DTO and HTTP contract tests; the actual application security chain has separate tests. */
class EmergencyControllerTests {

    private EmergencyProfileService profileService;
    private EmergencyQrService qrService;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        profileService = mock(EmergencyProfileService.class);
        qrService = mock(EmergencyQrService.class);
        mvc = MockMvcBuilders.standaloneSetup(new EmergencyProfileController(profileService), new EmergencyQrController(qrService))
                .setControllerAdvice(new RecordExceptionHandler()).build();
    }

    @Test
    void getProfileReturnsAuthorizedDtoWithNoStore() throws Exception {
        when(profileService.getProfile(eq(1L), anyString())).thenReturn(profile());
        mvc.perform(get("/api/v1/patients/1/emergency-profile"))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.data.emergencyProfileId").value(5))
                .andExpect(jsonPath("$.data.bloodGroup").value("O+"))
                .andExpect(jsonPath("$.data.version").value(1))
                .andExpect(jsonPath("$.meta.requestId").isString());
    }

    @Test
    void putProfileBindsVersionAndReturns200() throws Exception {
        when(profileService.saveProfile(eq(1L), any(), anyString())).thenReturn(profile());
        mvc.perform(put("/api/v1/patients/1/emergency-profile").contentType(MediaType.APPLICATION_JSON)
                .content("{\"bloodGroup\":\"O+\",\"allergies\":\"Synthetic\",\"version\":0}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.version").value(1));
        verify(profileService).saveProfile(eq(1L), argThat(input -> input.getVersion() == 0), anyString());
    }

    @Test
    void invalidBloodGroupLengthReturns400() throws Exception {
        mvc.perform(put("/api/v1/patients/1/emergency-profile").contentType(MediaType.APPLICATION_JSON)
                .content("{\"bloodGroup\":\"too-long-blood-group\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_INPUT"))
                .andExpect(jsonPath("$.fieldErrors.bloodGroup").exists());
        verifyNoInteractions(profileService);
    }

    @Test
    void staleProfileConflictReturns409() throws Exception {
        when(profileService.saveProfile(eq(1L), any(), anyString())).thenThrow(new RecordException(HttpStatus.CONFLICT,
                "PROFILE_VERSION_CONFLICT", "Retrieve the current profile."));
        mvc.perform(put("/api/v1/patients/1/emergency-profile").contentType(MediaType.APPLICATION_JSON)
                .content("{\"version\":0}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("PROFILE_VERSION_CONFLICT"));
    }

    @Test
    void qrCreationReturnsOnlySpecifiedFieldsWithNoStore() throws Exception {
        OffsetDateTime expiry = OffsetDateTime.now().plusMinutes(30);
        when(qrService.createQr(eq(1L), any(), anyString())).thenReturn(new QrResponse(8L, "encoded-image", expiry));
        mvc.perform(post("/api/v1/patients/1/emergency-qr").contentType(MediaType.APPLICATION_JSON)
                .content("{\"expiresAt\":\"" + expiry + "\"}"))
                .andExpect(status().isCreated()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.data.qrId").value(8))
                .andExpect(jsonPath("$.data.qrImageBase64").value("encoded-image"))
                .andExpect(jsonPath("$.data.expiresAt").exists())
                .andExpect(jsonPath("$.data.tokenHash").doesNotExist())
                .andExpect(jsonPath("$.data.token").doesNotExist())
                .andExpect(jsonPath("$.data.bloodGroup").doesNotExist());
    }

    @Test
    void qrCreationRejectsPastExpiry() throws Exception {
        mvc.perform(post("/api/v1/patients/1/emergency-qr").contentType(MediaType.APPLICATION_JSON)
                .content("{\"expiresAt\":\"" + OffsetDateTime.now().minusHours(1) + "\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.expiresAt").exists());
        verifyNoInteractions(qrService);
    }

    @Test
    void revokeReturns204WithEmptyBody() throws Exception {
        mvc.perform(post("/api/v1/emergency-qr/8/revoke"))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        verify(qrService).revokeQr(eq(8L), anyString());
    }

    private EmergencyProfileResponse profile() {
        return new EmergencyProfileResponse(5L, 1L, "O+", "Synthetic", null, null, null, 1, OffsetDateTime.now());
    }
}
