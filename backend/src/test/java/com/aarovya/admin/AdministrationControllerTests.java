package com.aarovya.admin;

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
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.aarovya.admin.controller.AdminController;
import com.aarovya.admin.controller.ComplaintController;
import com.aarovya.admin.controller.VerificationController;
import com.aarovya.admin.dto.response.AccountResponse;
import com.aarovya.admin.dto.response.ComplaintResponse;
import com.aarovya.admin.dto.response.DashboardResponse;
import com.aarovya.admin.dto.response.VerificationResponse;
import com.aarovya.admin.enums.AccountStatus;
import com.aarovya.admin.enums.ComplaintStatus;
import com.aarovya.admin.enums.VerificationStatus;
import com.aarovya.admin.service.AdminService;
import com.aarovya.admin.service.ComplaintService;
import com.aarovya.admin.service.VerificationService;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.record.controller.RecordExceptionHandler;

/** HTTP contract tests with mocked business services and separate application-security tests. */
class AdministrationControllerTests {

    private VerificationService verification;
    private ComplaintService complaint;
    private AdminService admin;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        verification = mock(VerificationService.class);
        complaint = mock(ComplaintService.class);
        admin = mock(AdminService.class);
        mvc = MockMvcBuilders.standaloneSetup(new VerificationController(verification), new ComplaintController(complaint),
                new AdminController(admin)).setControllerAdvice(new RecordExceptionHandler()).build();
    }

    @Test
    void verificationSubmissionAcceptsMultipartEvidenceAndReturnsSafeDto() throws Exception {
        when(verification.submit(any(), any(), anyString())).thenReturn(verificationResponse(VerificationStatus.PENDING));
        mvc.perform(multipart("/api/v1/verifications").file(new MockMultipartFile("evidence", "synthetic.pdf", "application/pdf",
                new byte[] {1, 2})).param("doctorId", "1"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.data.verificationId").value(8))
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.documentStorageKey").doesNotExist());
        verify(verification).submit(argThat(input -> input.getDoctorId().equals(1L) && input.getLabId() == null), any(), anyString());
    }

    @Test
    void multipartSubmissionWithoutEvidenceReturns400() throws Exception {
        mvc.perform(multipart("/api/v1/verifications").param("doctorId", "1"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_INPUT"));
        verifyNoInteractions(verification);
    }

    @Test
    void verificationListBindsStatusAndPagination() throws Exception {
        when(verification.list(eq(VerificationStatus.PENDING), eq(0), eq(5), anyString()))
                .thenReturn(new PageImpl<>(List.of(verificationResponse(VerificationStatus.PENDING)), PageRequest.of(0, 5), 1));
        mvc.perform(get("/api/v1/admin/verifications").param("status", "PENDING").param("size", "5"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data[0].verificationId").value(8))
                .andExpect(jsonPath("$.meta.size").value(5)).andExpect(jsonPath("$.meta.total").value(1));
    }

    @Test
    void verificationDecisionReturnsApprovedMetadata() throws Exception {
        when(verification.decide(eq(8L), any(), anyString())).thenReturn(verificationResponse(VerificationStatus.APPROVED));
        mvc.perform(post("/api/v1/admin/verifications/8/decision").contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"APPROVED\",\"reason\":\"Synthetic review\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("APPROVED"));
    }

    @Test
    void complaintSubmissionReturns201() throws Exception {
        when(complaint.submit(any(), anyString())).thenReturn(complaintResponse(ComplaintStatus.OPEN));
        mvc.perform(post("/api/v1/complaints").contentType(MediaType.APPLICATION_JSON)
                .content("{\"subject\":\"Synthetic\",\"description\":\"Synthetic complaint\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.data.complaintId").value(9))
                .andExpect(jsonPath("$.data.status").value("OPEN"));
    }

    @Test
    void complaintOwnListUsesCurrentActorServiceAndPageEnvelope() throws Exception {
        when(complaint.listOwn(eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(complaintResponse(ComplaintStatus.OPEN)), PageRequest.of(0, 20), 1));
        mvc.perform(get("/api/v1/complaints")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].complaintId").value(9)).andExpect(jsonPath("$.meta.total").value(1));
    }

    @Test
    void complaintAdminListBindsStatus() throws Exception {
        when(complaint.listAdmin(eq(ComplaintStatus.OPEN), eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(complaintResponse(ComplaintStatus.OPEN)), PageRequest.of(0, 20), 1));
        mvc.perform(get("/api/v1/admin/complaints").param("status", "OPEN"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data[0].status").value("OPEN"));
    }

    @Test
    void complaintDecisionReturnsResolution() throws Exception {
        when(complaint.decide(eq(9L), any(), anyString())).thenReturn(complaintResponse(ComplaintStatus.RESOLVED));
        mvc.perform(post("/api/v1/admin/complaints/9/decision").contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"RESOLVED\",\"resolution\":\"Synthetic resolution\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("RESOLVED"))
                .andExpect(jsonPath("$.data.resolvedBy").value(3));
    }

    @Test
    void accountsListReturnsNonclinicalSafeDto() throws Exception {
        when(admin.listAccounts(eq(AccountStatus.ACTIVE), eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(account(AccountStatus.ACTIVE)), PageRequest.of(0, 20), 1));
        mvc.perform(get("/api/v1/admin/accounts").param("status", "ACTIVE"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data[0].userId").value(2))
                .andExpect(jsonPath("$.data[0].passwordHash").doesNotExist()).andExpect(jsonPath("$.data[0].token").doesNotExist());
    }

    @Test
    void accountPatchReturnsUpdatedAccount() throws Exception {
        when(admin.updateAccount(eq(2L), any(), anyString())).thenReturn(account(AccountStatus.SUSPENDED));
        mvc.perform(patch("/api/v1/admin/accounts/2").contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"SUSPENDED\",\"reason\":\"Synthetic suspension\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("SUSPENDED"));
    }

    @Test
    void auditEventsUseRedactedResponseAndPageEnvelope() throws Exception {
        AuditLogResponse event = new AuditLogResponse(1L, 2L, null, "ACCOUNT", 5L, "ACCOUNT_STATUS_CHANGE", "ALLOWED",
                "synthetic", OffsetDateTime.now());
        when(admin.listAuditEvents(eq("ACCOUNT_STATUS_CHANGE"), eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(event), PageRequest.of(0, 20), 1));
        mvc.perform(get("/api/v1/admin/audit-events").param("action", "ACCOUNT_STATUS_CHANGE"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data[0].auditId").value(1))
                .andExpect(jsonPath("$.data[0].reason").doesNotExist()).andExpect(jsonPath("$.data[0].ipAddress").doesNotExist());
    }

    @Test
    void dashboardReturnsAggregateCounts() throws Exception {
        when(admin.dashboard(anyString())).thenReturn(new DashboardResponse(6, 5, 0, 1, 1, 2, 0, 3, 0, 1));
        mvc.perform(get("/api/v1/admin/dashboard")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalAccounts").value(6))
                .andExpect(jsonPath("$.data.pendingVerifications").value(1))
                .andExpect(jsonPath("$.data.openComplaints").value(3));
    }

    private VerificationResponse verificationResponse(VerificationStatus status) {
        return new VerificationResponse(8L, 1L, null, status, null, null, OffsetDateTime.now(), null);
    }

    private ComplaintResponse complaintResponse(ComplaintStatus status) {
        return new ComplaintResponse(9L, 2L, "Synthetic subject", "Synthetic complaint", status,
                status == ComplaintStatus.RESOLVED ? 3L : null, "Synthetic resolution", OffsetDateTime.now(), null);
    }

    private AccountResponse account(AccountStatus status) {
        return new AccountResponse(2L, "Synthetic account", "synthetic@example.test", status, List.of("PATIENT"), null, null);
    }
}
