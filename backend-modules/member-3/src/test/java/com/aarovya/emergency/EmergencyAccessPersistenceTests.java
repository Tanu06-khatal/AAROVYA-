package com.aarovya.emergency;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import javax.imageio.ImageIO;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.IllegalTransactionStateException;

import com.aarovya.emergency.dto.request.EmergencyAccessRequestDto;
import com.aarovya.emergency.dto.request.EmergencyDecisionRequest;
import com.aarovya.emergency.dto.request.EmergencyProfileRequest;
import com.aarovya.emergency.dto.request.EmergencyReviewRequest;
import com.aarovya.emergency.dto.request.QrCreateRequest;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.emergency.dto.response.EmergencyDecisionResponse;
import com.aarovya.emergency.dto.response.EmergencyRequestResponse;
import com.aarovya.emergency.dto.response.QrResponse;
import com.aarovya.emergency.enums.EmergencyQrStatus;
import com.aarovya.emergency.enums.EmergencyRequestStatus;
import com.aarovya.emergency.repository.EmergencyAccessGrantRepository;
import com.aarovya.emergency.repository.EmergencyAccessRequestRepository;
import com.aarovya.emergency.repository.EmergencyQrTokenRepository;
import com.aarovya.emergency.service.EmergencyAccessService;
import com.aarovya.emergency.service.EmergencyProfileService;
import com.aarovya.emergency.service.EmergencyQrService;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.DecodeHintType;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;

/** Tests real request, grant and QR transactions using synthetic identities and shared-service mocks. */
@SpringBootTest
@EnabledIfEnvironmentVariable(named = "AAROVYA_RECORD_TEST_DB_URL",
        matches = "jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/aarovya_record_test")
class EmergencyAccessPersistenceTests {

    private final ThreadLocal<Long> actor = ThreadLocal.withInitial(() -> 1L);

    @DynamicPropertySource
    static void testProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("AAROVYA_RECORD_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("AAROVYA_RECORD_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("AAROVYA_RECORD_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.enabled", () -> true);
        registry.add("spring.flyway.locations", () -> "classpath:db/record-test-fixtures,classpath:db/member3-pending");
        registry.add("aarovya.emergency.qr.max-lifetime", () -> "PT2H");
        registry.add("aarovya.emergency.grant.max-lifetime", () -> "PT15M");
    }

    @Autowired
    private EmergencyAccessService service;

    @Autowired
    private EmergencyProfileService profileService;

    @Autowired
    private EmergencyQrService qrService;

    @Autowired
    private EmergencyAccessRequestRepository requests;

    @Autowired
    private EmergencyAccessGrantRepository grants;

    @Autowired
    private EmergencyQrTokenRepository tokens;

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean
    private RecordIntegration integration;

    @BeforeEach
    void setUp() {
        jdbc.update("DELETE FROM \"emergencyAccessGrants\"");
        jdbc.update("DELETE FROM \"emergencyAccessRequests\"");
        jdbc.update("DELETE FROM \"emergencyQrTokens\"");
        jdbc.update("DELETE FROM \"emergencyProfiles\"");
        actor.set(1L);
        when(integration.currentUserId()).thenAnswer(invocation -> actor.get());
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_PROFILE_WRITE)).thenReturn(true);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_QR_CREATE)).thenReturn(true);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_QR_REVOKE)).thenReturn(true);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_ACCESS_HISTORY)).thenReturn(true);
        when(integration.mayAccessPatient(6L, 1L, RecordPermission.EMERGENCY_ACCESS_HISTORY)).thenReturn(true);
        when(integration.isActiveVerifiedDoctor(2L)).thenReturn(true);
        when(integration.isActiveVerifiedDoctor(5L)).thenReturn(true);
        for (long id : List.of(2L, 3L, 4L, 5L)) {
            when(integration.hasCurrentMfa(id)).thenReturn(true);
        }
        when(integration.mayAccessPatient(3L, 1L, RecordPermission.EMERGENCY_ACCESS_AUTHORIZE)).thenReturn(true);
        when(integration.mayAccessPatient(4L, 1L, RecordPermission.EMERGENCY_ACCESS_AUTHORIZE)).thenReturn(true);
        when(integration.mayAccessPatient(4L, 1L, RecordPermission.EMERGENCY_ACCESS_REVIEW)).thenReturn(true);
    }

    @Test
    void verifiedDoctorCanRequestAndApprovalIsInitiallyPending() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        EmergencyRequestResponse response = request(qr, 2L);
        var saved = requests.findById(response.getRequestId()).orElseThrow();
        assertEquals(EmergencyRequestStatus.PENDING, saved.getStatus());
        assertEquals(qr.getQrId(), saved.getQrId());
        assertEquals(2L, saved.getProfessionalId());
        assertNull(saved.getDecidedBy());
        assertNull(saved.getDecidedAt());
        assertEquals("Synthetic emergency justification", saved.getJustification());
        assertEquals(0, grants.count());
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(RecordException.class,
                () -> service.getGrantedProfile(999999L, "not-approved")).getStatus());
        verify(integration).audit(eq(2L), eq(1L), eq("EMERGENCY_ACCESS_REQUEST"), eq(response.getRequestId()),
                eq("EMERGENCY_ACCESS_REQUEST"), eq("ALLOWED"), isNull(), anyString());
    }

    @Test
    void invalidOpaqueTokenCannotCreateRequest() {
        actor.set(2L);
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(RecordException.class, () -> service.requestAccess(
                new EmergencyAccessRequestDto("x".repeat(43), "Synthetic emergency"), "invalid-token")).getStatus());
        assertEquals(0, requests.count());
        verify(integration).audit(eq(2L), isNull(), eq("EMERGENCY_ACCESS_REQUEST"), isNull(),
                eq("EMERGENCY_ACCESS_REQUEST"), eq("DENIED"), anyString(), eq("invalid-token"));
    }

    @Test
    void expiredQrIsDeniedEvenIfItsStatusRemainsActive() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        OffsetDateTime time = OffsetDateTime.now();
        jdbc.update("UPDATE \"emergencyQrTokens\" SET created_at = ?, expires_at = ? WHERE qr_id = ?",
                time.minusHours(2), time.minusHours(1), qr.getQrId());
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(RecordException.class, () -> request(qr, 2L)).getStatus());
        assertEquals(0, requests.count());
    }

    @Test
    void revokedQrCannotCreateRequest() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        qrService.revokeQr(qr.getQrId(), "revoke");
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(RecordException.class, () -> request(qr, 2L)).getStatus());
        assertEquals(0, requests.count());
    }

    @Test
    void unverifiedDoctorAndMissingMfaAreDenied() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        when(integration.isActiveVerifiedDoctor(2L)).thenReturn(false);
        assertEquals("PROFESSIONAL_NOT_ELIGIBLE", assertThrows(RecordException.class, () -> request(qr, 2L)).getCode());
        when(integration.isActiveVerifiedDoctor(2L)).thenReturn(true);
        when(integration.hasCurrentMfa(2L)).thenReturn(false);
        assertEquals("MFA_REQUIRED", assertThrows(RecordException.class, () -> request(qr, 2L)).getCode());
        assertEquals(0, requests.count());
    }

    @Test
    void requestRequiresMeaningfulJustification() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        actor.set(2L);
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class, () -> service.requestAccess(
                new EmergencyAccessRequestDto(decode(qr), "short"), "short")).getStatus());
        assertEquals(0, requests.count());
    }

    @Test
    void scopedAdminApprovesAndOnlyDoctorReceivesMinimalProfile() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        EmergencyRequestResponse request = request(qr, 2L);
        EmergencyDecisionResponse decision = approve(request.getRequestId(), 3L);
        assertEquals(EmergencyRequestStatus.APPROVED, decision.getStatus());
        assertEquals(3L, requests.findById(request.getRequestId()).orElseThrow().getDecidedBy());
        assertEquals(Duration.ofMinutes(15), Duration.between(decision.getValidFrom(), decision.getExpiresAt()));
        assertEquals(1, grants.count());

        actor.set(2L);
        var profile = service.getGrantedProfile(decision.getGrantId(), "read");
        assertEquals("O+", profile.getBloodGroup());
        assertEquals("Synthetic allergy", profile.getAllergies());
        assertNull(profile.getPatientId());
        assertNull(profile.getEmergencyProfileId());
        assertNull(profile.getVersion());
        assertNull(profile.getUpdatedAt());
        verify(integration).audit(eq(2L), eq(1L), eq("EMERGENCY_ACCESS_GRANT"), eq(decision.getGrantId()),
                eq("EMERGENCY_ACCESS_READ"), eq("ALLOWED"), isNull(), eq("read"));
    }

    @Test
    void grantLifetimeIsCappedByQrExpiry() throws Exception {
        QrResponse qr = createProfileAndQr(5);
        EmergencyDecisionResponse decision = approve(request(qr, 2L).getRequestId(), 3L);
        assertEquals(qr.getExpiresAt().toInstant(), decision.getExpiresAt().toInstant());
        assertTrue(decision.getExpiresAt().isAfter(decision.getValidFrom()));
    }

    @Test
    void unauthorizedAdminAndAdminWithoutMfaCannotApprove() throws Exception {
        Long id = request(createProfileAndQr(30), 2L).getRequestId();
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> approve(id, 5L)).getStatus());
        when(integration.hasCurrentMfa(3L)).thenReturn(false);
        assertEquals("MFA_REQUIRED", assertThrows(RecordException.class, () -> approve(id, 3L)).getCode());
        assertEquals(EmergencyRequestStatus.PENDING, requests.findById(id).orElseThrow().getStatus());
        assertEquals(0, grants.count());
    }

    @Test
    void requesterCannotApproveOwnRequestEvenWithAdminScope() throws Exception {
        Long id = request(createProfileAndQr(30), 2L).getRequestId();
        when(integration.mayAccessPatient(2L, 1L, RecordPermission.EMERGENCY_ACCESS_AUTHORIZE)).thenReturn(true);
        assertEquals("SELF_APPROVAL_DENIED", assertThrows(RecordException.class, () -> approve(id, 2L)).getCode());
        assertEquals(0, grants.count());
    }

    @Test
    void rejectionCreatesNoGrantAndRequestCannotBeDecidedAgain() throws Exception {
        Long id = request(createProfileAndQr(30), 2L).getRequestId();
        actor.set(3L);
        EmergencyDecisionResponse rejected = service.authorizeRequest(id,
                new EmergencyDecisionRequest(EmergencyRequestStatus.REJECTED, "Synthetic rejection"), "reject");
        assertEquals(EmergencyRequestStatus.REJECTED, rejected.getStatus());
        assertNull(rejected.getGrantId());
        assertEquals(0, grants.count());
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class, () -> approve(id, 3L)).getStatus());
    }

    @Test
    void approvalChecksRequesterStillEligibleAndQrStillActive() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long id = request(qr, 2L).getRequestId();
        when(integration.isActiveVerifiedDoctor(2L)).thenReturn(false);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> approve(id, 3L)).getStatus());
        when(integration.isActiveVerifiedDoctor(2L)).thenReturn(true);
        actor.set(1L);
        qrService.revokeQr(qr.getQrId(), "revoke-before-approval");
        assertEquals("EMERGENCY_QR_INACTIVE", assertThrows(RecordException.class, () -> approve(id, 3L)).getCode());
        assertEquals(0, grants.count());
        assertEquals(EmergencyRequestStatus.PENDING, requests.findById(id).orElseThrow().getStatus());
    }

    @Test
    void concurrentApprovalsCreateAtMostOneGrant() throws Exception {
        Long id = request(createProfileAndQr(30), 2L).getRequestId();
        CountDownLatch start = new CountDownLatch(1);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var first = pool.submit(() -> approveAfterStart(start, id, 3L));
            var second = pool.submit(() -> approveAfterStart(start, id, 4L));
            start.countDown();
            assertNotEquals(first.get(20, TimeUnit.SECONDS), second.get(20, TimeUnit.SECONDS));
        }
        assertEquals(1, grants.count());
        assertEquals(EmergencyRequestStatus.APPROVED, requests.findById(id).orElseThrow().getStatus());
        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO \"emergencyAccessGrants\" (request_id, valid_from, expires_at) VALUES (?, ?, ?)",
                id, OffsetDateTime.now(), OffsetDateTime.now().plusMinutes(1)));
    }

    @Test
    void expiredGrantAndRevokedGrantBothDenyProfileRead() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long expired = approve(request(qr, 2L).getRequestId(), 3L).getGrantId();
        Long revoked = approve(request(qr, 2L).getRequestId(), 3L).getGrantId();
        OffsetDateTime time = OffsetDateTime.now();
        jdbc.update("UPDATE \"emergencyAccessGrants\" SET valid_from = ?, expires_at = ? WHERE grant_id = ?",
                time.minusMinutes(20), time.minusMinutes(5), expired);
        jdbc.update("UPDATE \"emergencyAccessGrants\" SET revoked_at = ? WHERE grant_id = ?", time, revoked);
        actor.set(2L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(expired, "expired")).getStatus());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(revoked, "revoked")).getStatus());
    }

    @Test
    void currentQrExpiryAndDoctorVerificationAndMfaAreRecheckedOnRead() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long grant = approve(request(qr, 2L).getRequestId(), 3L).getGrantId();
        actor.set(2L);
        assertNotNull(service.getGrantedProfile(grant, "initial"));
        when(integration.isActiveVerifiedDoctor(2L)).thenReturn(false);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(grant, "unverified")).getStatus());
        when(integration.isActiveVerifiedDoctor(2L)).thenReturn(true);
        when(integration.hasCurrentMfa(2L)).thenReturn(false);
        assertEquals("MFA_REQUIRED", assertThrows(RecordException.class, () -> service.getGrantedProfile(grant, "no-mfa")).getCode());
        when(integration.hasCurrentMfa(2L)).thenReturn(true);
        OffsetDateTime time = OffsetDateTime.now();
        jdbc.update("UPDATE \"emergencyQrTokens\" SET created_at = ?, expires_at = ? WHERE qr_id = ?",
                time.minusHours(1), time.minusMinutes(1), qr.getQrId());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(grant, "qr-expired")).getStatus());
    }

    @Test
    void anotherVerifiedDoctorCannotUseGrant() throws Exception {
        Long grant = approve(request(createProfileAndQr(30), 2L).getRequestId(), 3L).getGrantId();
        actor.set(5L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(grant, "other-doctor")).getStatus());
        verify(integration).audit(eq(5L), eq(1L), eq("EMERGENCY_ACCESS_GRANT"), eq(grant), eq("EMERGENCY_ACCESS_READ"),
                eq("DENIED"), anyString(), eq("other-doctor"));
    }

    @Test
    void actualPhase4RotationInvalidatesAllAssociatedGrants() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long first = approve(request(qr, 2L).getRequestId(), 3L).getGrantId();
        Long second = approve(request(qr, 5L).getRequestId(), 3L).getGrantId();
        actor.set(1L);
        QrResponse next = qrService.createQr(1L, new QrCreateRequest(OffsetDateTime.now().plusMinutes(30)), "rotate");
        assertEquals(EmergencyQrStatus.REVOKED, tokens.findById(qr.getQrId()).orElseThrow().getStatus());
        assertEquals(EmergencyQrStatus.ACTIVE, tokens.findById(next.getQrId()).orElseThrow().getStatus());
        assertNotNull(grants.findById(first).orElseThrow().getRevokedAt());
        assertNotNull(grants.findById(second).orElseThrow().getRevokedAt());
        actor.set(2L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(first, "after-rotation")).getStatus());
    }

    @Test
    void actualPhase4RevocationInvalidatesAssociatedGrant() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long grant = approve(request(qr, 2L).getRequestId(), 3L).getGrantId();
        actor.set(1L);
        qrService.revokeQr(qr.getQrId(), "revoke");
        assertNotNull(grants.findById(grant).orElseThrow().getRevokedAt());
        assertEquals(EmergencyQrStatus.REVOKED, tokens.findById(qr.getQrId()).orElseThrow().getStatus());
        actor.set(2L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(grant, "after-revoke")).getStatus());
    }

    @Test
    void concurrentRevocationAndApprovalCannotLeaveUsableGrant() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long id = request(qr, 2L).getRequestId();
        CountDownLatch start = new CountDownLatch(1);
        boolean approved;
        try (var pool = Executors.newFixedThreadPool(2)) {
            var decision = pool.submit(() -> approveAfterStart(start, id, 3L));
            var revocation = pool.submit(() -> {
                start.await();
                actor.set(1L);
                qrService.revokeQr(qr.getQrId(), "concurrent-revoke");
                return true;
            });
            start.countDown();
            approved = decision.get(20, TimeUnit.SECONDS);
            assertTrue(revocation.get(20, TimeUnit.SECONDS));
        }
        assertEquals(EmergencyQrStatus.REVOKED, tokens.findById(qr.getQrId()).orElseThrow().getStatus());
        if (approved) {
            assertEquals(1, grants.count());
            var grant = grants.findAll().getFirst();
            assertNotNull(grant.getRevokedAt());
            actor.set(2L);
            assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getGrantedProfile(grant.getGrantId(), "after-race")).getStatus());
        } else {
            assertEquals(0, grants.count());
            assertEquals(EmergencyRequestStatus.PENDING, requests.findById(id).orElseThrow().getStatus());
        }
    }

    @Test
    void independentAdminCanReviewHistoricalGrantOnce() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long grant = approve(request(qr, 2L).getRequestId(), 3L).getGrantId();
        actor.set(2L);
        assertNotNull(service.getGrantedProfile(grant, "read"));
        actor.set(1L);
        qrService.revokeQr(qr.getQrId(), "revoke");

        EmergencyReviewRequest review = new EmergencyReviewRequest("ACCEPTED", "Synthetic oversight notes");
        when(integration.mayAccessPatient(3L, 1L, RecordPermission.EMERGENCY_ACCESS_REVIEW)).thenReturn(true);
        when(integration.mayAccessPatient(2L, 1L, RecordPermission.EMERGENCY_ACCESS_REVIEW)).thenReturn(true);
        actor.set(3L);
        assertEquals("INDEPENDENT_REVIEW_REQUIRED", assertThrows(RecordException.class, () -> service.reviewGrant(grant, review, "approver")).getCode());
        actor.set(2L);
        assertEquals("INDEPENDENT_REVIEW_REQUIRED", assertThrows(RecordException.class, () -> service.reviewGrant(grant, review, "requester")).getCode());
        actor.set(4L);
        var reviewed = service.reviewGrant(grant, review, "review");
        assertEquals(4L, reviewed.getReviewedBy());
        assertEquals("ACCEPTED", reviewed.getReviewOutcome());
        assertEquals(4L, grants.findById(grant).orElseThrow().getReviewedBy());
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class, () -> service.reviewGrant(grant, review, "repeat")).getStatus());
    }

    @Test
    void historyUsesPatientScopedPaginatedSharedAudit() {
        AuditLogResponse event = auditEvent(1L, "EMERGENCY_ACCESS_READ");
        when(integration.findEmergencyAccessHistory(eq(1L), eq(1L), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(event), PageRequest.of(0, 5), 1));
        var result = service.getAccessHistory(1L, 0, 5, "history");
        assertEquals(1, result.getTotalElements());
        assertEquals(1L, result.getContent().getFirst().getPatientId());
        verify(integration).findEmergencyAccessHistory(eq(1L), eq(1L), argThat(page -> page.getPageSize() == 5
                && page.getPageNumber() == 0 && page.getSort().isSorted()));
        actor.set(2L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.getAccessHistory(1L, 0, 5, "other")).getStatus());
        verify(integration, never()).findEmergencyAccessHistory(eq(2L), anyLong(), any());
    }

    @Test
    void historyRejectsIncorrectlyScopedAuditResponse() {
        actor.set(6L);
        when(integration.findEmergencyAccessHistory(eq(6L), eq(1L), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(auditEvent(2L, "EMERGENCY_ACCESS_READ"))));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.getAccessHistory(1L, 0, 20, "wrong-patient")).getStatus());
    }

    @Test
    void approvalAuditFailureRollsBackRequestDecisionAndGrant() throws Exception {
        Long id = request(createProfileAndQr(30), 2L).getRequestId();
        doAnswer(invocation -> {
            assertEquals(1, grants.count());
            throw new IllegalStateException("Synthetic audit failure");
        }).when(integration).audit(eq(3L), eq(1L), eq("EMERGENCY_ACCESS_REQUEST"), eq(id),
                eq("EMERGENCY_ACCESS_AUTHORIZE"), eq("ALLOWED"), anyString(), anyString());
        assertThrows(IllegalStateException.class, () -> approve(id, 3L));
        assertEquals(0, grants.count());
        assertEquals(EmergencyRequestStatus.PENDING, requests.findById(id).orElseThrow().getStatus());
    }

    @Test
    void qrAuditFailureRollsBackQrAndGrantRevocationTogether() throws Exception {
        QrResponse qr = createProfileAndQr(30);
        Long grant = approve(request(qr, 2L).getRequestId(), 3L).getGrantId();
        doAnswer(invocation -> {
            assertNotNull(grants.findById(grant).orElseThrow().getRevokedAt());
            throw new IllegalStateException("Synthetic audit failure");
        }).when(integration).audit(eq(1L), eq(1L), eq("EMERGENCY_QR"), eq(qr.getQrId()), eq("EMERGENCY_QR_REVOKE"),
                eq("ALLOWED"), isNull(), anyString());
        actor.set(1L);
        assertThrows(IllegalStateException.class, () -> qrService.revokeQr(qr.getQrId(), "rollback"));
        assertEquals(EmergencyQrStatus.ACTIVE, tokens.findById(qr.getQrId()).orElseThrow().getStatus());
        assertNull(grants.findById(grant).orElseThrow().getRevokedAt());
    }

    @Test
    void grantRevocationHookRequiresQrTransaction() {
        assertThrows(IllegalTransactionStateException.class, () -> service.revokeAssociatedGrants(1L, OffsetDateTime.now()));
    }

    private boolean approveAfterStart(CountDownLatch start, Long id, Long administrator) throws InterruptedException {
        start.await();
        try {
            approve(id, administrator);
            return true;
        } catch (RecordException ex) {
            assertEquals(HttpStatus.CONFLICT, ex.getStatus());
            return false;
        }
    }

    private QrResponse createProfileAndQr(int minutes) {
        actor.set(1L);
        profileService.saveProfile(1L, new EmergencyProfileRequest("O+", "Synthetic allergy", "Synthetic condition",
                "Synthetic medication", "Synthetic note", null), "profile");
        return qrService.createQr(1L, new QrCreateRequest(OffsetDateTime.now().plusMinutes(minutes)), "qr");
    }

    private EmergencyRequestResponse request(QrResponse qr, Long doctor) throws Exception {
        actor.set(doctor);
        return service.requestAccess(new EmergencyAccessRequestDto(decode(qr), "Synthetic emergency justification"), "request");
    }

    private EmergencyDecisionResponse approve(Long id, Long administrator) {
        actor.set(administrator);
        return service.authorizeRequest(id, new EmergencyDecisionRequest(EmergencyRequestStatus.APPROVED, "Synthetic approval"), "approve");
    }

    private AuditLogResponse auditEvent(Long patientId, String action) {
        return new AuditLogResponse(1L, 2L, patientId, "EMERGENCY_ACCESS_GRANT", 1L, action, "ALLOWED", "synthetic", OffsetDateTime.now());
    }

    private String decode(QrResponse response) throws Exception {
        try (ByteArrayInputStream input = new ByteArrayInputStream(Base64.getDecoder().decode(response.getQrImageBase64()))) {
            BufferedImage image = ImageIO.read(input);
            int width = image.getWidth();
            int height = image.getHeight();
            int[] pixels = image.getRGB(0, 0, width, height, null, 0, width);
            // The generated PNG contains a pure QR symbol; test its payload without camera-location heuristics.
            return new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(width, height, pixels))),
                    Map.of(DecodeHintType.PURE_BARCODE, Boolean.TRUE)).getText();
        }
    }
}
