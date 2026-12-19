package com.aarovya.admin;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.aarovya.admin.dto.request.AccountStatusRequest;
import com.aarovya.admin.dto.request.ComplaintDecisionRequest;
import com.aarovya.admin.dto.request.ComplaintRequest;
import com.aarovya.admin.dto.request.VerificationDecisionRequest;
import com.aarovya.admin.dto.request.VerificationRequest;
import com.aarovya.admin.dto.response.AccountCounts;
import com.aarovya.admin.dto.response.AccountResponse;
import com.aarovya.admin.dto.response.ComplaintResponse;
import com.aarovya.admin.dto.response.VerificationResponse;
import com.aarovya.admin.enums.AccountStatus;
import com.aarovya.admin.enums.AdminPermission;
import com.aarovya.admin.enums.ComplaintStatus;
import com.aarovya.admin.enums.VerificationStatus;
import com.aarovya.admin.integration.AdminIntegration;
import com.aarovya.admin.integration.ProfessionalVerificationIntegration;
import com.aarovya.admin.repository.ComplaintRepository;
import com.aarovya.admin.repository.VerificationRepository;
import com.aarovya.admin.service.AdminService;
import com.aarovya.admin.service.ComplaintService;
import com.aarovya.admin.service.VerificationService;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.integration.RecordMalwareScanner;

/** Real Member 3 persistence with test-only shared-service answers operating on synthetic reference rows. */
@SpringBootTest
@EnabledIfEnvironmentVariable(named = "AAROVYA_RECORD_TEST_DB_URL",
        matches = "jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/aarovya_record_test")
class AdministrationPersistenceTests {

    private static final Path STORAGE = Path.of(System.getProperty("java.io.tmpdir"), "aarovya-admin-test-" + UUID.randomUUID());
    private final ThreadLocal<Long> actor = ThreadLocal.withInitial(() -> 1L);

    @DynamicPropertySource
    static void testProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("AAROVYA_RECORD_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("AAROVYA_RECORD_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("AAROVYA_RECORD_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.enabled", () -> true);
        registry.add("spring.flyway.locations", () -> "classpath:db/record-test-fixtures,classpath:db/member3-pending");
        registry.add("aarovya.storage.root", () -> STORAGE.toString());
    }

    @Autowired
    private VerificationService verificationService;

    @Autowired
    private ComplaintService complaintService;

    @Autowired
    private AdminService adminService;

    @Autowired
    private VerificationRepository verifications;

    @Autowired
    private ComplaintRepository complaints;

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean
    private RecordIntegration integration;

    @MockitoBean
    private ProfessionalVerificationIntegration professionals;

    @MockitoBean
    private AdminIntegration accounts;

    @MockitoBean
    private RecordMalwareScanner scanner;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("DELETE FROM \"verifications\"");
        jdbc.update("DELETE FROM \"complaints\"");
        jdbc.update("UPDATE \"doctorProfiles\" SET verification_status = 'PENDING'");
        jdbc.update("UPDATE \"laboratories\" SET verification_status = 'PENDING'");
        jdbc.update("UPDATE users SET status = 'ACTIVE'");
        jdbc.update("DELETE FROM \"authSessions\"");
        jdbc.update("INSERT INTO \"authSessions\" (user_id) VALUES (2), (2), (3)");
        clearStorage();
        actor.set(1L);

        // Simulate Member 1's current-account guard with the synthetic database status.
        when(integration.currentUserId()).thenAnswer(invocation -> {
            Long id = actor.get();
            return accountStatus(id) == AccountStatus.ACTIVE ? id : null;
        });
        when(integration.hasCurrentMfa(3L)).thenReturn(true);
        when(integration.hasCurrentMfa(4L)).thenReturn(true);
        when(integration.mayAdminister(eq(3L), any(AdminPermission.class), nullable(Long.class))).thenReturn(true);
        when(integration.mayAdminister(eq(4L), any(AdminPermission.class), nullable(Long.class))).thenReturn(true);
        when(integration.maySubmitVerification(anyLong(), nullable(Long.class), nullable(Long.class))).thenAnswer(invocation -> {
            Long user = invocation.getArgument(0);
            Long doctorId = invocation.getArgument(1);
            return doctorId != null ? List.of(2L, 3L, 5L).contains(user) : List.of(4L, 6L).contains(user);
        });
        when(scanner.isClean(any(Path.class))).thenReturn(true);

        // Simulate Member 2 row locking and updates in the real Spring transaction.
        when(professionals.lockOwnerId(nullable(Long.class), nullable(Long.class))).thenAnswer(invocation -> {
            Long doctor = invocation.getArgument(0);
            Long lab = invocation.getArgument(1);
            List<Long> owners = doctor != null
                    ? jdbc.queryForList("SELECT user_id FROM \"doctorProfiles\" WHERE doctor_id = ? FOR UPDATE", Long.class, doctor)
                    : jdbc.queryForList("SELECT owner_id FROM \"laboratories\" WHERE lab_id = ? FOR UPDATE", Long.class, lab);
            return owners.isEmpty() ? null : owners.getFirst();
        });
        when(professionals.isEligibleToApply(nullable(Long.class), nullable(Long.class))).thenAnswer(invocation ->
                professionalStatus(invocation.getArgument(0), invocation.getArgument(1)) != VerificationStatus.APPROVED);
        doAnswer(invocation -> {
            updateProfessional(invocation.getArgument(0), invocation.getArgument(1), invocation.getArgument(2));
            return null;
        }).when(professionals).updateVerificationStatus(nullable(Long.class), nullable(Long.class), any(VerificationStatus.class));

        // Simulate Member 1 account locks, status changes and atomic session revocation.
        when(accounts.lockAccountForUpdate(anyLong())).thenAnswer(invocation -> {
            Long id = invocation.getArgument(0);
            List<AccountResponse> rows = jdbc.query("SELECT user_id, status FROM users WHERE user_id = ? FOR UPDATE",
                    (rs, row) -> account(rs.getLong("user_id"), AccountStatus.valueOf(rs.getString("status"))), id);
            return rows.isEmpty() ? null : rows.getFirst();
        });
        when(accounts.mayChangeAccountStatus(anyLong(), anyLong(), any(AccountStatus.class))).thenAnswer(invocation -> {
            Long target = invocation.getArgument(1);
            return target != 3L && target != 4L;
        });
        when(accounts.updateAccountStatus(anyLong(), any(AccountStatus.class))).thenAnswer(invocation -> {
            Long id = invocation.getArgument(0);
            AccountStatus status = invocation.getArgument(1);
            jdbc.update("UPDATE users SET status = ? WHERE user_id = ?", status.name(), id);
            return account(id, status);
        });
        doAnswer(invocation -> {
            Long id = invocation.getArgument(0);
            jdbc.update("UPDATE \"authSessions\" SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL", OffsetDateTime.now(), id);
            return null;
        }).when(accounts).revokeUserSessions(anyLong());
        when(accounts.findAccounts(anyLong(), nullable(AccountStatus.class), any(Pageable.class))).thenAnswer(invocation -> {
            AccountStatus status = invocation.getArgument(1);
            Pageable pageable = invocation.getArgument(2);
            List<AccountResponse> all = status == null
                    ? jdbc.query("SELECT user_id, status FROM users ORDER BY user_id DESC", (rs, row) -> account(rs.getLong("user_id"), AccountStatus.valueOf(rs.getString("status"))))
                    : jdbc.query("SELECT user_id, status FROM users WHERE status = ? ORDER BY user_id DESC", (rs, row) ->
                            account(rs.getLong("user_id"), AccountStatus.valueOf(rs.getString("status"))), status.name());
            int start = (int) Math.min(pageable.getOffset(), all.size());
            int end = Math.min(start + pageable.getPageSize(), all.size());
            return new PageImpl<>(all.subList(start, end), pageable, all.size());
        });
        when(accounts.getAccountCounts(anyLong())).thenAnswer(invocation -> jdbc.queryForObject(
                "SELECT count(*) AS total, count(*) FILTER (WHERE status='ACTIVE') AS active, "
                        + "count(*) FILTER (WHERE status='INACTIVE') AS inactive, count(*) FILTER (WHERE status='SUSPENDED') AS suspended FROM users",
                (rs, row) -> new AccountCounts(rs.getLong("total"), rs.getLong("active"), rs.getLong("inactive"), rs.getLong("suspended"))));
    }

    @AfterAll
    static void clearStorage() throws Exception {
        if (Files.isDirectory(STORAGE)) {
            try (var files = Files.list(STORAGE)) {
                for (Path file : files.toList()) {
                    Files.delete(file);
                }
            }
            Files.delete(STORAGE);
        }
    }

    @Test
    void pendingDoctorAndLabOwnersCanSubmitPrivateEvidence() throws Exception {
        VerificationResponse doctor = submitDoctor(1L, 2L);
        VerificationResponse lab = submitLab(1L, 4L);
        assertEquals(VerificationStatus.PENDING, doctor.getStatus());
        assertEquals(VerificationStatus.PENDING, lab.getStatus());
        assertEquals(1L, doctor.getDoctorId());
        assertNull(doctor.getLabId());
        String key = verifications.findById(doctor.getVerificationId()).orElseThrow().getDocumentStorageKey();
        assertEquals(UUID.fromString(key).toString(), key);
        assertArrayEquals(evidence().getBytes(), Files.readAllBytes(STORAGE.resolve(key)));
        assertEquals(2, fileCount());
    }

    @Test
    void invalidVerificationTargetAndNonOwnerAreDenied() throws Exception {
        actor.set(2L);
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class,
                () -> verificationService.submit(new VerificationRequest(1L, 1L), evidence(), "both")).getStatus());
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class,
                () -> verificationService.submit(new VerificationRequest(null, null), evidence(), "neither")).getStatus());
        actor.set(5L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> verificationService.submit(new VerificationRequest(1L, null), evidence(), "nonowner")).getStatus());
        assertEquals(0, verifications.count());
        assertEquals(0, fileCount());
        verify(integration).audit(eq(5L), isNull(), eq("VERIFICATION"), isNull(), eq("VERIFICATION_SUBMIT"),
                eq("DENIED"), anyString(), eq("nonowner"));
    }

    @Test
    void duplicatePendingApplicationDoesNotCreateSecondFile() throws Exception {
        submitDoctor(1L, 2L);
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class, () -> submitDoctor(1L, 2L)).getStatus());
        assertEquals(1, verifications.count());
        assertEquals(1, fileCount());
    }

    @Test
    void privateEvidenceValidationRejectsInvalidSignatureAndScannerFailure() throws Exception {
        actor.set(2L);
        MockMultipartFile invalid = new MockMultipartFile("evidence", "fake.pdf", "application/pdf", "invalid".getBytes(StandardCharsets.UTF_8));
        assertEquals(HttpStatus.UNSUPPORTED_MEDIA_TYPE, assertThrows(RecordException.class,
                () -> verificationService.submit(new VerificationRequest(1L, null), invalid, "invalid")).getStatus());
        when(scanner.isClean(any(Path.class))).thenReturn(false);
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class, () -> submitDoctor(1L, 2L)).getStatus());
        assertEquals(0, verifications.count());
        assertEquals(0, fileCount());
    }

    @Test
    void failedSubmissionRollsBackProfileApplicationAndEvidence() throws Exception {
        updateProfessional(1L, null, VerificationStatus.REJECTED);
        doAnswer(invocation -> {
            assertEquals(VerificationStatus.PENDING, professionalStatus(1L, null));
            assertEquals(1, verifications.count());
            throw new IllegalStateException("Synthetic audit failure");
        }).when(integration).audit(eq(2L), isNull(), eq("VERIFICATION"), anyLong(), eq("VERIFICATION_SUBMIT"),
                eq("ALLOWED"), isNull(), anyString());
        assertThrows(IllegalStateException.class, () -> submitDoctor(1L, 2L));
        assertEquals(VerificationStatus.REJECTED, professionalStatus(1L, null));
        assertEquals(0, verifications.count());
        assertEquals(0, fileCount());
    }

    @Test
    void adminCannotApproveOwnProfessionalApplication() {
        Long id = submitDoctor(2L, 3L).getVerificationId();
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> decide(id, 3L, VerificationStatus.APPROVED)).getStatus());
        assertEquals(VerificationStatus.PENDING, verifications.findById(id).orElseThrow().getStatus());
        assertEquals(VerificationStatus.PENDING, professionalStatus(2L, null));
    }

    @Test
    void adminDecisionUpdatesProfessionalStatusAndAudits() {
        Long doctor = submitDoctor(1L, 2L).getVerificationId();
        Long lab = submitLab(1L, 4L).getVerificationId();
        VerificationResponse approved = decide(doctor, 3L, VerificationStatus.APPROVED);
        VerificationResponse rejected = decide(lab, 3L, VerificationStatus.REJECTED);
        assertEquals(VerificationStatus.APPROVED, professionalStatus(1L, null));
        assertEquals(VerificationStatus.REJECTED, professionalStatus(null, 1L));
        assertEquals(3L, approved.getReviewedBy());
        assertNotNull(approved.getReviewedAt());
        assertEquals(VerificationStatus.REJECTED, rejected.getStatus());
        verify(integration).audit(eq(3L), isNull(), eq("VERIFICATION"), eq(doctor), eq("VERIFICATION_DECIDE"),
                eq("ALLOWED"), contains("APPROVED"), anyString());
    }

    @Test
    void invalidAndRepeatedVerificationDecisionsAreRejected() {
        Long id = submitDoctor(1L, 2L).getVerificationId();
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class, () -> decide(id, 3L, VerificationStatus.PENDING)).getStatus());
        decide(id, 3L, VerificationStatus.APPROVED);
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class, () -> decide(id, 4L, VerificationStatus.REJECTED)).getStatus());
        assertEquals(VerificationStatus.APPROVED, professionalStatus(1L, null));
    }

    @Test
    void professionalUpdateFailureRollsBackBothDecisionAndProfileStatus() {
        Long id = submitDoctor(1L, 2L).getVerificationId();
        doAnswer(invocation -> {
            updateProfessional(1L, null, VerificationStatus.APPROVED);
            throw new IllegalStateException("Synthetic professional update failure");
        }).when(professionals).updateVerificationStatus(eq(1L), isNull(), eq(VerificationStatus.APPROVED));
        assertThrows(IllegalStateException.class, () -> decide(id, 3L, VerificationStatus.APPROVED));
        assertEquals(VerificationStatus.PENDING, verifications.findById(id).orElseThrow().getStatus());
        assertEquals(VerificationStatus.PENDING, professionalStatus(1L, null));
    }

    @Test
    void concurrentVerificationDecisionsAllowOnlyOneAndKeepProfileConsistent() throws Exception {
        Long id = submitDoctor(1L, 2L).getVerificationId();
        CountDownLatch start = new CountDownLatch(1);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var a = pool.submit(() -> decideAfterStart(start, id, 3L, VerificationStatus.APPROVED));
            var b = pool.submit(() -> decideAfterStart(start, id, 4L, VerificationStatus.REJECTED));
            start.countDown();
            assertNotEquals(a.get(20, TimeUnit.SECONDS), b.get(20, TimeUnit.SECONDS));
        }
        assertEquals(verifications.findById(id).orElseThrow().getStatus(), professionalStatus(1L, null));
        assertEquals(1, verifications.count());
    }

    @Test
    void verificationListFiltersScopeStatusAndTotalBeforePagination() {
        Long first = submitDoctor(1L, 2L).getVerificationId();
        Long hidden = submitLab(1L, 4L).getVerificationId();
        Long last = submitDoctor(3L, 5L).getVerificationId();
        decide(first, 3L, VerificationStatus.APPROVED);
        when(integration.mayAdminister(3L, AdminPermission.VERIFICATION_LIST, hidden)).thenReturn(false);
        var page = verificationService.list(VerificationStatus.PENDING, 0, 1, "list");
        assertEquals(1, page.getTotalElements());
        assertEquals(last, page.getContent().getFirst().getVerificationId());
        assertEquals(1, verificationService.list(VerificationStatus.APPROVED, 0, 20, "approved").getTotalElements());
    }

    @Test
    void authenticatedUsersCanSubmitAndRetrieveOnlyOwnComplaints() {
        ComplaintResponse first = complain(1L);
        ComplaintResponse second = complain(2L);
        assertEquals(ComplaintStatus.OPEN, first.getStatus());
        assertEquals(2L, second.getUserId());
        var own = complaintService.listOwn(0, 20, "own");
        assertEquals(1, own.getTotalElements());
        assertEquals(second.getComplaintId(), own.getContent().getFirst().getComplaintId());
        assertThrows(RecordException.class, () -> complaintService.decide(first.getComplaintId(),
                new ComplaintDecisionRequest(ComplaintStatus.RESOLVED, "Synthetic resolution"), "unauthorized"));
    }

    @Test
    void complaintResolutionAndHistoryAreRecorded() {
        Long id = complain(1L).getComplaintId();
        actor.set(3L);
        ComplaintResponse progress = complaintService.decide(id, new ComplaintDecisionRequest(ComplaintStatus.IN_PROGRESS,
                "Synthetic progress"), "progress");
        assertNull(progress.getResolvedBy());
        assertNull(progress.getResolvedAt());
        ComplaintResponse resolved = complaintService.decide(id, new ComplaintDecisionRequest(ComplaintStatus.RESOLVED,
                "Synthetic resolution"), "resolve");
        assertEquals(ComplaintStatus.RESOLVED, resolved.getStatus());
        assertEquals(3L, resolved.getResolvedBy());
        assertNotNull(resolved.getResolvedAt());
        assertEquals("Synthetic resolution", resolved.getResolution());
        verify(integration).audit(eq(3L), isNull(), eq("COMPLAINT"), eq(id), eq("COMPLAINT_DECIDE"), eq("ALLOWED"),
                contains("RESOLVED"), eq("resolve"));
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class, () -> complaintService.decide(id,
                new ComplaintDecisionRequest(ComplaintStatus.OPEN, "Reopen"), "invalid")).getStatus());
    }

    @Test
    void adminComplaintListAndDecisionRespectScopeAndMfa() {
        Long visible = complain(1L).getComplaintId();
        Long hidden = complain(2L).getComplaintId();
        actor.set(3L);
        when(integration.mayAdminister(3L, AdminPermission.COMPLAINT_LIST, hidden)).thenReturn(false);
        when(integration.mayAdminister(3L, AdminPermission.COMPLAINT_DECIDE, hidden)).thenReturn(false);
        var result = complaintService.listAdmin(ComplaintStatus.OPEN, 0, 1, "scoped");
        assertEquals(1, result.getTotalElements());
        assertEquals(visible, result.getContent().getFirst().getComplaintId());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> complaintService.decide(hidden,
                new ComplaintDecisionRequest(ComplaintStatus.RESOLVED, "Resolution"), "denied")).getStatus());
        when(integration.hasCurrentMfa(3L)).thenReturn(false);
        assertEquals("MFA_REQUIRED", assertThrows(RecordException.class, () -> complaintService.listAdmin(null, 0, 20, "no-mfa")).getCode());
    }

    @Test
    void accountListingPaginatesAndFiltersStatusThroughSharedAdapter() {
        jdbc.update("UPDATE users SET status = 'SUSPENDED' WHERE user_id IN (2,5)");
        actor.set(3L);
        var first = adminService.listAccounts(AccountStatus.SUSPENDED, 0, 1, "first");
        var second = adminService.listAccounts(AccountStatus.SUSPENDED, 1, 1, "second");
        assertEquals(2, first.getTotalElements());
        assertEquals(AccountStatus.SUSPENDED, first.getContent().getFirst().getStatus());
        assertEquals(5L, first.getContent().getFirst().getUserId());
        assertEquals(2L, second.getContent().getFirst().getUserId());
        verify(accounts).findAccounts(eq(3L), eq(AccountStatus.SUSPENDED), argThat(page -> page.getPageSize() == 1 && page.getPageNumber() == 1));
    }

    @Test
    void suspensionUsesLockedAccountAndRevokesSessionsAndSimulatedAuthentication() {
        complain(2L);
        actor.set(3L);
        AccountResponse suspended = adminService.updateAccount(2L, new AccountStatusRequest(AccountStatus.SUSPENDED,
                "Synthetic account suspension"), "suspend");
        assertEquals(AccountStatus.SUSPENDED, suspended.getStatus());
        assertEquals(AccountStatus.SUSPENDED, accountStatus(2L));
        assertEquals(0L, activeSessions(2L));
        var order = inOrder(accounts);
        order.verify(accounts).lockAccountForUpdate(2L);
        order.verify(accounts).mayChangeAccountStatus(3L, 2L, AccountStatus.SUSPENDED);
        order.verify(accounts).updateAccountStatus(2L, AccountStatus.SUSPENDED);
        order.verify(accounts).revokeUserSessions(2L);
        // Test-only current-user answer denies a suspended account. Actual JWT enforcement belongs to Member 1.
        actor.set(2L);
        assertEquals(HttpStatus.UNAUTHORIZED, assertThrows(RecordException.class, () -> complaintService.listOwn(0, 20, "suspended")).getStatus());
    }

    @Test
    void unauthorizedPrivilegedAccountChangeIsDenied() {
        actor.set(3L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> adminService.updateAccount(4L,
                new AccountStatusRequest(AccountStatus.SUSPENDED, "Synthetic privileged change"), "privileged")).getStatus());
        assertEquals(AccountStatus.ACTIVE, accountStatus(4L));
        verify(accounts, never()).updateAccountStatus(anyLong(), any());
        verify(accounts, never()).revokeUserSessions(anyLong());
    }

    @Test
    void failedSessionRevocationRollsBackAccountChangeAndSessions() {
        actor.set(3L);
        doAnswer(invocation -> {
            jdbc.update("UPDATE \"authSessions\" SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = ?", 2L);
            throw new IllegalStateException("Synthetic session revocation failure");
        }).when(accounts).revokeUserSessions(2L);
        assertThrows(IllegalStateException.class, () -> adminService.updateAccount(2L,
                new AccountStatusRequest(AccountStatus.SUSPENDED, "Synthetic suspension"), "rollback"));
        assertEquals(AccountStatus.ACTIVE, accountStatus(2L));
        assertEquals(2L, activeSessions(2L));
    }

    @Test
    void accountAndAuditScopeEnforcementRejectsIncorrectAdapterResults() {
        actor.set(3L);
        when(integration.mayAdminister(3L, AdminPermission.ACCOUNT_LIST, 6L)).thenReturn(false);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> adminService.listAccounts(null, 0, 20, "bad-account-scope")).getStatus());

        AuditLogResponse event = auditEvent(8L);
        when(accounts.findAuditEvents(eq(3L), eq("RECORD_READ"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(event), PageRequest.of(0, 20), 1));
        when(integration.mayAdminister(3L, AdminPermission.AUDIT_LIST, 8L)).thenReturn(false);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> adminService.listAuditEvents("RECORD_READ", 0, 20, "bad-audit-scope")).getStatus());
    }

    @Test
    void auditRejectsDuplicateMalformedAndMisPagedAdapterRows() {
        actor.set(3L);
        AuditLogResponse event = auditEvent(8L);
        when(accounts.findAuditEvents(eq(3L), eq("RECORD_READ"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(event, event), PageRequest.of(0, 20), 2),
                        new PageImpl<>(List.of(event), PageRequest.of(0, 5), 1));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> adminService.listAuditEvents("RECORD_READ", 0, 20, "duplicate")).getStatus());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> adminService.listAuditEvents("RECORD_READ", 0, 20, "wrong-page")).getStatus());
        event.setOutcome("UNEXPECTED");
        when(accounts.findAuditEvents(eq(3L), eq("RECORD_READ"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(event), PageRequest.of(0, 20), 1));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> adminService.listAuditEvents("RECORD_READ", 0, 20, "malformed")).getStatus());
    }

    @Test
    void auditListReturnsScopedMetadataWithoutPatientIdentity() {
        actor.set(3L);
        when(accounts.findAuditEvents(eq(3L), eq("RECORD_READ"), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(auditEvent(8L)), PageRequest.of(0, 10), 1));
        var page = adminService.listAuditEvents("RECORD_READ", 0, 10, "audit");
        assertEquals(1, page.getTotalElements());
        assertNull(page.getContent().getFirst().getPatientId());
        assertEquals("RECORD_READ", page.getContent().getFirst().getAction());
        verify(accounts).findAuditEvents(eq(3L), eq("RECORD_READ"), argThat(value -> value.getPageSize() == 10));
    }

    @Test
    void dashboardReturnsActualScopedAggregateCounts() {
        Long approved = submitDoctor(1L, 2L).getVerificationId();
        Long hidden = submitLab(1L, 4L).getVerificationId();
        decide(approved, 3L, VerificationStatus.APPROVED);
        Long open = complain(1L).getComplaintId();
        Long resolved = complain(2L).getComplaintId();
        actor.set(3L);
        complaintService.decide(resolved, new ComplaintDecisionRequest(ComplaintStatus.RESOLVED, "Synthetic resolution"), "resolve");
        jdbc.update("UPDATE users SET status = 'SUSPENDED' WHERE user_id = 5");
        when(integration.mayAdminister(3L, AdminPermission.DASHBOARD_VERIFICATIONS, hidden)).thenReturn(false);
        when(integration.mayAdminister(3L, AdminPermission.DASHBOARD_COMPLAINTS, open)).thenReturn(false);
        var dashboard = adminService.dashboard("dashboard");
        assertEquals(6, dashboard.getTotalAccounts());
        assertEquals(5, dashboard.getActiveAccounts());
        assertEquals(1, dashboard.getSuspendedAccounts());
        assertEquals(1, dashboard.getApprovedVerifications());
        assertEquals(0, dashboard.getPendingVerifications());
        assertEquals(0, dashboard.getOpenComplaints());
        assertEquals(1, dashboard.getResolvedComplaints());
    }

    @Test
    void unavailableDashboardDataAndUnscopedAdminFailClosed() {
        actor.set(3L);
        when(accounts.getAccountCounts(3L)).thenReturn(new AccountCounts(null, 0L, 0L, 0L));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class, () -> adminService.dashboard("missing")).getStatus());
        actor.set(2L);
        when(integration.hasCurrentMfa(2L)).thenReturn(true);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> adminService.listAccounts(null, 0, 20, "unauthorized")).getStatus());
    }

    private boolean decideAfterStart(CountDownLatch start, Long id, Long admin, VerificationStatus decision) throws InterruptedException {
        start.await();
        try {
            decide(id, admin, decision);
            return true;
        } catch (RecordException ex) {
            assertEquals(HttpStatus.CONFLICT, ex.getStatus());
            return false;
        }
    }

    private VerificationResponse submitDoctor(Long doctor, Long owner) {
        actor.set(owner);
        return verificationService.submit(new VerificationRequest(doctor, null), evidence(), "submit-doctor");
    }

    private VerificationResponse submitLab(Long lab, Long owner) {
        actor.set(owner);
        return verificationService.submit(new VerificationRequest(null, lab), evidence(), "submit-lab");
    }

    private VerificationResponse decide(Long id, Long admin, VerificationStatus decision) {
        actor.set(admin);
        return verificationService.decide(id, new VerificationDecisionRequest(decision, "Synthetic review"), "decision");
    }

    private MockMultipartFile evidence() {
        return new MockMultipartFile("evidence", "synthetic.pdf", "application/pdf", "%PDF-1.7\nSynthetic evidence".getBytes(StandardCharsets.UTF_8));
    }

    private ComplaintResponse complain(Long user) {
        actor.set(user);
        return complaintService.submit(new ComplaintRequest("Synthetic subject", "Synthetic complaint"), "complaint");
    }

    private VerificationStatus professionalStatus(Long doctor, Long lab) {
        return VerificationStatus.valueOf(doctor != null
                ? jdbc.queryForObject("SELECT verification_status FROM \"doctorProfiles\" WHERE doctor_id = ?", String.class, doctor)
                : jdbc.queryForObject("SELECT verification_status FROM \"laboratories\" WHERE lab_id = ?", String.class, lab));
    }

    private void updateProfessional(Long doctor, Long lab, VerificationStatus status) {
        if (doctor != null) {
            jdbc.update("UPDATE \"doctorProfiles\" SET verification_status = ? WHERE doctor_id = ?", status.name(), doctor);
        } else {
            jdbc.update("UPDATE \"laboratories\" SET verification_status = ? WHERE lab_id = ?", status.name(), lab);
        }
    }

    private AccountStatus accountStatus(Long id) {
        return AccountStatus.valueOf(jdbc.queryForObject("SELECT status FROM users WHERE user_id = ?", String.class, id));
    }

    private AccountResponse account(Long id, AccountStatus status) {
        List<String> roles = id == 3L || id == 4L ? List.of("ADMIN") : List.of("PATIENT");
        return new AccountResponse(id, "Synthetic account", "synthetic@example.test", status, roles, null, null);
    }

    private Long activeSessions(Long id) {
        return jdbc.queryForObject("SELECT count(*) FROM \"authSessions\" WHERE user_id = ? AND revoked_at IS NULL", Long.class, id);
    }

    private AuditLogResponse auditEvent(Long id) {
        return new AuditLogResponse(id, 2L, 1L, "MEDICAL_RECORD", 17L, "RECORD_READ", "ALLOWED", "synthetic", OffsetDateTime.now());
    }

    private long fileCount() throws Exception {
        if (!Files.isDirectory(STORAGE)) {
            return 0;
        }
        try (var files = Files.list(STORAGE)) {
            return files.count();
        }
    }
}
