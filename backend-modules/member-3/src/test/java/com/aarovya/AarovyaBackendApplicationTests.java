package com.aarovya;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.timeline.repository.MedicalTimelineRepository;
import com.aarovya.emergency.repository.EmergencyProfileRepository;
import com.aarovya.emergency.repository.EmergencyQrTokenRepository;
import com.aarovya.emergency.repository.EmergencyAccessRequestRepository;
import com.aarovya.emergency.repository.EmergencyAccessGrantRepository;
import com.aarovya.admin.repository.VerificationRepository;
import com.aarovya.admin.repository.ComplaintRepository;

@SpringBootTest(properties = {
        "spring.autoconfigure.exclude="
                + "org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration,"
                + "org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration,"
                + "org.springframework.boot.autoconfigure.flyway.FlywayAutoConfiguration"
})
@AutoConfigureMockMvc
class AarovyaBackendApplicationTests {

    @MockitoBean
    private MedicalRecordRepository records;

    @MockitoBean
    private RecordVersionRepository versions;

    @MockitoBean
    private MedicalTimelineRepository timeline;

    @MockitoBean
    private EmergencyProfileRepository emergencyProfiles;

    @MockitoBean
    private EmergencyQrTokenRepository emergencyQrTokens;

    @MockitoBean
    private EmergencyAccessRequestRepository emergencyAccessRequests;

    @MockitoBean
    private EmergencyAccessGrantRepository emergencyAccessGrants;

    @MockitoBean
    private VerificationRepository verifications;

    @MockitoBean
    private ComplaintRepository complaints;

    @MockitoBean
    private com.aarovya.ai.repository.AiJobRepository aiJobs;

    @MockitoBean
    private com.aarovya.ai.repository.AiConversationRepository aiConversations;

    @MockitoBean
    private org.springframework.transaction.PlatformTransactionManager transactionManager;

    private final MockMvc mockMvc;

    @Autowired
    AarovyaBackendApplicationTests(MockMvc mockMvc) {
        this.mockMvc = mockMvc;
    }

    @Test
    void contextLoads() {
    }

    @Test
    void anonymousRequestsAreDenied() throws Exception {
        mockMvc.perform(get("/api/v1/patients/1/records"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "PATIENT")
    void authenticatedRequestsAreDeniedUntilSharedSecurityIsIntegrated() throws Exception {
        mockMvc.perform(get("/api/v1/patients/1/records"))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymousTimelineRequestsAreDenied() throws Exception {
        mockMvc.perform(get("/api/v1/patients/1/timeline"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "DOCTOR")
    void authenticatedTimelineRequestsAreDeniedUntilSharedSecurityIsIntegrated() throws Exception {
        mockMvc.perform(get("/api/v1/patients/1/timeline"))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymousEmergencyProfileRequestsAreDenied() throws Exception {
        mockMvc.perform(get("/api/v1/patients/1/emergency-profile"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "PATIENT")
    void authenticatedEmergencyProfileAndQrRequestsRemainDenied() throws Exception {
        mockMvc.perform(get("/api/v1/patients/1/emergency-profile")).andExpect(status().isForbidden());
        mockMvc.perform(put("/api/v1/patients/1/emergency-profile").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/patients/1/emergency-qr").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/emergency-qr/1/revoke").with(csrf())).andExpect(status().isForbidden());
    }

    @Test
    void anonymousEmergencyAccessRequestsRemainDenied() throws Exception {
        mockMvc.perform(get("/api/v1/emergency-access/grants/1/profile")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "DOCTOR", username = "synthetic-professional")
    void authenticatedEmergencyAccessRoutesRemainDenied() throws Exception {
        mockMvc.perform(post("/api/v1/emergency-access/requests").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/emergency-access/requests/1/authorize").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/emergency-access/grants/1/profile")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/patients/1/emergency-access-history")).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/emergency-access/1/reviews").with(csrf())).andExpect(status().isForbidden());
    }

    @Test
    void anonymousAdministrationRequestsRemainDenied() throws Exception {
        mockMvc.perform(get("/api/v1/admin/accounts")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/complaints")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void authenticatedAdministrationRoutesRemainDenied() throws Exception {
        mockMvc.perform(post("/api/v1/verifications").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/admin/verifications")).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/admin/verifications/1/decision").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/complaints").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/complaints")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/admin/complaints")).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/admin/complaints/1/decision").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/admin/accounts")).andExpect(status().isForbidden());
        mockMvc.perform(patch("/api/v1/admin/accounts/1").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/admin/audit-events")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/admin/dashboard")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "PATIENT")
    void allAiGatewayRoutesRemainDeniedUntilSharedAuthentication() throws Exception {
        mockMvc.perform(post("/api/v1/records/1/ai-processings").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/ai-jobs/1")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/records/1/ai-artifacts")).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/ai-conversations").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/ai-conversations/1/messages").with(csrf())).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/ai-conversations/1/messages")).andExpect(status().isForbidden());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/v1/ai-conversations/1")
                .with(csrf())).andExpect(status().isForbidden());
    }
}
