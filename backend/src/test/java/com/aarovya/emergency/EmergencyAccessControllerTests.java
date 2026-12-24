package com.aarovya.emergency;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.OffsetDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.aarovya.emergency.controller.EmergencyAccessController;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.emergency.dto.response.EmergencyDecisionResponse;
import com.aarovya.emergency.dto.response.EmergencyProfileResponse;
import com.aarovya.emergency.dto.response.EmergencyRequestResponse;
import com.aarovya.emergency.dto.response.EmergencyReviewResponse;
import com.aarovya.emergency.enums.EmergencyRequestStatus;
import com.aarovya.emergency.service.EmergencyAccessService;
import com.aarovya.record.controller.RecordExceptionHandler;
import com.aarovya.record.exception.RecordException;

/** Isolated controller contracts; application-level security remains tested separately. */
class EmergencyAccessControllerTests {

    private EmergencyAccessService service;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        service = mock(EmergencyAccessService.class);
        mvc = MockMvcBuilders.standaloneSetup(new EmergencyAccessController(service))
                .setControllerAdvice(new RecordExceptionHandler()).build();
    }

    @Test
    void pendingRequestReturns201WithoutPatientOrTokenData() throws Exception {
        when(service.requestAccess(any(), anyString())).thenReturn(new EmergencyRequestResponse(8L,
                EmergencyRequestStatus.PENDING, OffsetDateTime.now()));

        mvc.perform(post("/api/v1/emergency-access/requests").contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\":\"" + "a".repeat(43) + "\",\"justification\":\"Synthetic emergency\"}"))
                .andExpect(status().isCreated()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.data.requestId").value(8)).andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.patientId").doesNotExist()).andExpect(jsonPath("$.data.token").doesNotExist())
                .andExpect(jsonPath("$.data.bloodGroup").doesNotExist()).andExpect(jsonPath("$.data.grantId").doesNotExist());
    }

    @Test
    void shortJustificationReturns400WithoutEchoingToken() throws Exception {
        mvc.perform(post("/api/v1/emergency-access/requests").contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\":\"" + "a".repeat(43) + "\",\"justification\":\"short\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.justification").exists())
                .andExpect(jsonPath("$.token").doesNotExist());
        verifyNoInteractions(service);
    }

    @Test
    void authorizeReturnsDecisionAndGrantTimes() throws Exception {
        OffsetDateTime time = OffsetDateTime.now();
        when(service.authorizeRequest(eq(8L), any(), anyString())).thenReturn(new EmergencyDecisionResponse(8L,
                EmergencyRequestStatus.APPROVED, time, 9L, time, time.plusMinutes(15)));

        mvc.perform(post("/api/v1/emergency-access/requests/8/authorize").contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"APPROVED\",\"reason\":\"Synthetic approval\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("APPROVED"))
                .andExpect(jsonPath("$.data.grantId").value(9)).andExpect(jsonPath("$.data.expiresAt").exists())
                .andExpect(jsonPath("$.data.allergies").doesNotExist());
    }

    @Test
    void rejectionReturnsNoGrant() throws Exception {
        when(service.authorizeRequest(eq(8L), any(), anyString())).thenReturn(new EmergencyDecisionResponse(8L,
                EmergencyRequestStatus.REJECTED, OffsetDateTime.now(), null, null, null));

        mvc.perform(post("/api/v1/emergency-access/requests/8/authorize").contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"REJECTED\",\"reason\":\"Synthetic rejection\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("REJECTED"))
                .andExpect(jsonPath("$.data.grantId").doesNotExist());
    }

    @Test
    void grantedProfileReturnsMinimumFieldsAndNoStore() throws Exception {
        when(service.getGrantedProfile(eq(9L), anyString())).thenReturn(new EmergencyProfileResponse(null, null,
                "O+", "Synthetic allergy", "Synthetic condition", "Synthetic medication", "Synthetic notes", null, null));

        mvc.perform(get("/api/v1/emergency-access/grants/9/profile"))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(jsonPath("$.data.bloodGroup").value("O+"))
                .andExpect(jsonPath("$.data.allergies").exists()).andExpect(jsonPath("$.data.medicalConditions").exists())
                .andExpect(jsonPath("$.data.essentialMedications").exists()).andExpect(jsonPath("$.data.emergencyNotes").exists())
                .andExpect(jsonPath("$.data.patientId").doesNotHaveJsonPath())
                .andExpect(jsonPath("$.data.emergencyProfileId").doesNotHaveJsonPath())
                .andExpect(jsonPath("$.data.version").doesNotHaveJsonPath()).andExpect(jsonPath("$.data.updatedAt").doesNotHaveJsonPath());
    }

    @Test
    void deniedGrantReadReturns403WithoutProfile() throws Exception {
        when(service.getGrantedProfile(eq(9L), anyString())).thenThrow(new RecordException(HttpStatus.FORBIDDEN,
                "EMERGENCY_GRANT_DENIED", "Emergency access is not available."));
        mvc.perform(get("/api/v1/emergency-access/grants/9/profile"))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("EMERGENCY_GRANT_DENIED"))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void patientHistoryReturnsPageEnvelope() throws Exception {
        AuditLogResponse event = new AuditLogResponse(1L, 2L, 1L, "EMERGENCY_ACCESS_GRANT", 9L, "EMERGENCY_ACCESS_READ",
                "ALLOWED", "synthetic", OffsetDateTime.now());
        when(service.getAccessHistory(eq(1L), eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(event), PageRequest.of(0, 20), 1));
        mvc.perform(get("/api/v1/patients/1/emergency-access-history"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data[0].patientId").value(1))
                .andExpect(jsonPath("$.data[0].reason").doesNotExist()).andExpect(jsonPath("$.data[0].ipAddress").doesNotExist())
                .andExpect(jsonPath("$.meta.total").value(1)).andExpect(jsonPath("$.meta.requestId").isString());
    }

    @Test
    void independentReviewReturnsReviewMetadata() throws Exception {
        when(service.reviewGrant(eq(9L), any(), anyString())).thenReturn(new EmergencyReviewResponse(9L, 4L,
                OffsetDateTime.now(), "ACCEPTED"));
        mvc.perform(post("/api/v1/emergency-access/9/reviews").contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"ACCEPTED\",\"notes\":\"Synthetic review\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.grantId").value(9))
                .andExpect(jsonPath("$.data.reviewOutcome").value("ACCEPTED"));
    }
}
