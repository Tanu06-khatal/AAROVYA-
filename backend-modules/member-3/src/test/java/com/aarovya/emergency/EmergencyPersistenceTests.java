package com.aarovya.emergency;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.HexFormat;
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
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.aarovya.emergency.dto.request.EmergencyProfileRequest;
import com.aarovya.emergency.dto.request.QrCreateRequest;
import com.aarovya.emergency.dto.response.EmergencyProfileResponse;
import com.aarovya.emergency.dto.response.QrResponse;
import com.aarovya.emergency.entity.EmergencyQrToken;
import com.aarovya.emergency.enums.EmergencyQrStatus;
import com.aarovya.emergency.repository.EmergencyProfileRepository;
import com.aarovya.emergency.repository.EmergencyQrTokenRepository;
import com.aarovya.emergency.service.EmergencyProfileService;
import com.aarovya.emergency.service.EmergencyQrService;
import com.aarovya.emergency.service.EmergencyAccessService;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.DecodeHintType;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;

@SpringBootTest
@EnabledIfEnvironmentVariable(named = "AAROVYA_RECORD_TEST_DB_URL",
        matches = "jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/aarovya_record_test")
class EmergencyPersistenceTests {

    @DynamicPropertySource
    static void testProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("AAROVYA_RECORD_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("AAROVYA_RECORD_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("AAROVYA_RECORD_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.enabled", () -> true);
        registry.add("spring.flyway.locations", () -> "classpath:db/record-test-fixtures,classpath:db/member3-pending");
        registry.add("aarovya.emergency.qr.max-lifetime", () -> "PT2H");
    }

    @Autowired
    private EmergencyProfileService profileService;

    @Autowired
    private EmergencyQrService qrService;

    @Autowired
    private EmergencyProfileRepository profiles;

    @Autowired
    private EmergencyQrTokenRepository tokens;

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean
    private RecordIntegration integration;

    @MockitoBean
    private EmergencyAccessService grantRevocation;

    @BeforeEach
    void setUp() {
        jdbc.update("DELETE FROM \"emergencyAccessGrants\"");
        jdbc.update("DELETE FROM \"emergencyAccessRequests\"");
        jdbc.update("DELETE FROM \"emergencyQrTokens\"");
        jdbc.update("DELETE FROM \"emergencyProfiles\"");
        when(integration.currentUserId()).thenReturn(1L);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_PROFILE_READ)).thenReturn(true);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_PROFILE_WRITE)).thenReturn(true);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_QR_CREATE)).thenReturn(true);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.EMERGENCY_QR_REVOKE)).thenReturn(true);
    }

    @Test
    void createsReadsAndUpdatesEmergencyProfile() {
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(RecordException.class,
                () -> profileService.getProfile(1L, "missing")).getStatus());

        EmergencyProfileResponse created = createProfile();
        assertEquals(1L, created.getPatientId());
        assertEquals(0, created.getVersion());
        assertEquals("O+", created.getBloodGroup());
        assertEquals("Synthetic allergy", created.getAllergies());
        assertEquals(created.getEmergencyProfileId(), profileService.getProfile(1L, "read").getEmergencyProfileId());

        EmergencyProfileRequest update = request(created.getVersion());
        update.setAllergies("Updated synthetic allergy");
        update.setEmergencyNotes(null);
        EmergencyProfileResponse updated = profileService.saveProfile(1L, update, "update");
        assertEquals(created.getEmergencyProfileId(), updated.getEmergencyProfileId());
        assertEquals(1, updated.getVersion());
        assertEquals("Updated synthetic allergy", updated.getAllergies());
        assertNull(updated.getEmergencyNotes());
        assertEquals(1, profiles.count());
    }

    @Test
    void staleOrMissingUpdateVersionIsRejected() {
        EmergencyProfileResponse created = createProfile();
        profileService.saveProfile(1L, request(created.getVersion()), "update");
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class,
                () -> profileService.saveProfile(1L, request(created.getVersion()), "stale")).getStatus());
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class,
                () -> profileService.saveProfile(1L, request(null), "missing-version")).getStatus());
        assertEquals(1, profiles.count());
        assertEquals(1, profileService.getProfile(1L, "read").getVersion());
    }

    @Test
    void concurrentCreationPreventsDuplicateProfiles() throws Exception {
        CountDownLatch start = new CountDownLatch(1);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var first = pool.submit(() -> saveAfterStart(start, null, "create-a"));
            var second = pool.submit(() -> saveAfterStart(start, null, "create-b"));
            start.countDown();
            int successful = (first.get(20, TimeUnit.SECONDS) ? 1 : 0) + (second.get(20, TimeUnit.SECONDS) ? 1 : 0);
            assertEquals(1, successful);
        }
        assertEquals(1, profiles.count());
        assertThrows(DataIntegrityViolationException.class,
                () -> jdbc.update("INSERT INTO \"emergencyProfiles\" (patient_id) VALUES (?)", 1L));
    }

    @Test
    void concurrentUpdatesWithSameVersionAllowOneWinner() throws Exception {
        EmergencyProfileResponse profile = createProfile();
        CountDownLatch start = new CountDownLatch(1);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var first = pool.submit(() -> saveAfterStart(start, profile.getVersion(), "update-a"));
            var second = pool.submit(() -> saveAfterStart(start, profile.getVersion(), "update-b"));
            start.countDown();
            int successful = (first.get(20, TimeUnit.SECONDS) ? 1 : 0) + (second.get(20, TimeUnit.SECONDS) ? 1 : 0);
            assertEquals(1, successful);
        }
        assertEquals(1, profileService.getProfile(1L, "read").getVersion());
    }

    @Test
    void invalidProfileFieldsAreRejected() {
        EmergencyProfileRequest invalid = request(null);
        invalid.setBloodGroup("too-long-blood-group");
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class,
                () -> profileService.saveProfile(1L, invalid, "invalid")).getStatus());
        invalid.setBloodGroup("O+");
        invalid.setEmergencyNotes("Synthetic\0invalid");
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class,
                () -> profileService.saveProfile(1L, invalid, "invalid")).getStatus());
        assertEquals(0, profiles.count());
    }

    @Test
    void unauthorizedPatientCannotReadOrWriteAnotherProfile() {
        createProfile();
        when(integration.currentUserId()).thenReturn(2L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> profileService.getProfile(1L, "denied-read")).getStatus());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> profileService.saveProfile(1L, request(0), "denied-write")).getStatus());
        verify(integration).audit(eq(2L), eq(1L), eq("EMERGENCY_PROFILE"), isNull(),
                eq("EMERGENCY_PROFILE_READ"), eq("DENIED"), anyString(), eq("denied-read"));
        assertEquals(0, profiles.findByPatientId(1L).orElseThrow().getVersion());
    }

    @Test
    void verifiedGuardianScopePermitsProfileButNotQrGeneration() {
        EmergencyProfileResponse profile = createProfile();
        when(integration.currentUserId()).thenReturn(3L);
        when(integration.mayAccessPatient(3L, 1L, RecordPermission.EMERGENCY_PROFILE_READ)).thenReturn(true);
        when(integration.mayAccessPatient(3L, 1L, RecordPermission.EMERGENCY_PROFILE_WRITE)).thenReturn(true);
        assertEquals(profile.getEmergencyProfileId(), profileService.getProfile(1L, "guardian-read").getEmergencyProfileId());
        assertEquals(1, profileService.saveProfile(1L, request(profile.getVersion()), "guardian-write").getVersion());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> createQr("guardian-qr")).getStatus());
        assertEquals(0, tokens.count());
    }

    @Test
    void actualZxingImageContainsOnlyOpaqueTokenAndDatabaseStoresItsHash() throws Exception {
        EmergencyProfileResponse profile = createProfile();
        QrResponse response = createQr("generate");
        String raw = decode(response);
        assertTrue(raw.matches("[A-Za-z0-9_-]{43}"));
        assertEquals(32, Base64.getUrlDecoder().decode(raw).length);
        EmergencyQrToken token = tokens.findById(response.getQrId()).orElseThrow();
        assertEquals(profile.getEmergencyProfileId(), token.getEmergencyProfileId());
        assertEquals(HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8))),
                token.getTokenHash());
        assertNotEquals(raw, token.getTokenHash());
        assertEquals(EmergencyQrStatus.ACTIVE, token.getStatus());
        assertEquals(response.getQrId(), qrService.findActiveQrId(raw).orElseThrow());
        assertEquals(response.getExpiresAt().toInstant(), token.getExpiresAt().toInstant());
        assertFalse(raw.contains("Synthetic"));
        assertFalse(raw.contains(profile.getBloodGroup()));
    }

    @Test
    void pastAndBeyondMaximumQrExpiryAreRejected() {
        createProfile();
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class, () -> qrService.createQr(1L,
                new QrCreateRequest(OffsetDateTime.now().minusSeconds(1)), "past")).getStatus());
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class, () -> qrService.createQr(1L,
                new QrCreateRequest(OffsetDateTime.now().plusHours(3)), "too-far")).getStatus());
        assertEquals(0, tokens.count());
    }

    @Test
    void elapsedQrExpiryDeniesLookupEvenBeforeStatusIsUpdated() throws Exception {
        createProfile();
        QrResponse expired = createQr("first");
        String raw = decode(expired);
        OffsetDateTime now = OffsetDateTime.now();
        jdbc.update("UPDATE \"emergencyQrTokens\" SET created_at = ?, expires_at = ? WHERE qr_id = ?",
                now.minusHours(2), now.minusHours(1), expired.getQrId());

        assertEquals(EmergencyQrStatus.ACTIVE, tokens.findById(expired.getQrId()).orElseThrow().getStatus());
        assertTrue(qrService.findActiveQrId(raw).isEmpty());
        QrResponse next = createQr("replace-expired");
        assertEquals(EmergencyQrStatus.EXPIRED, tokens.findById(expired.getQrId()).orElseThrow().getStatus());
        assertEquals(next.getQrId(), qrService.findActiveQrId(decode(next)).orElseThrow());
        verify(grantRevocation).revokeAssociatedGrants(eq(expired.getQrId()), any());
    }

    @Test
    void rotationRevokesPreviousTokenAndCallsGrantHook() throws Exception {
        createProfile();
        QrResponse first = createQr("first");
        QrResponse second = createQr("rotate");
        EmergencyQrToken old = tokens.findById(first.getQrId()).orElseThrow();
        assertEquals(EmergencyQrStatus.REVOKED, old.getStatus());
        assertNotNull(old.getRevokedAt());
        assertTrue(qrService.findActiveQrId(decode(first)).isEmpty());
        assertEquals(second.getQrId(), qrService.findActiveQrId(decode(second)).orElseThrow());
        assertEquals(2, tokens.count());
        verify(grantRevocation).revokeAssociatedGrants(eq(first.getQrId()), any());
    }

    @Test
    void explicitRevocationInvalidatesTokenAndIsIdempotent() throws Exception {
        createProfile();
        QrResponse response = createQr("generate");
        qrService.revokeQr(response.getQrId(), "revoke");
        EmergencyQrToken revoked = tokens.findById(response.getQrId()).orElseThrow();
        assertEquals(EmergencyQrStatus.REVOKED, revoked.getStatus());
        assertNotNull(revoked.getRevokedAt());
        assertTrue(qrService.findActiveQrId(decode(response)).isEmpty());
        qrService.revokeQr(response.getQrId(), "repeat");
        assertEquals(revoked.getRevokedAt(), tokens.findById(response.getQrId()).orElseThrow().getRevokedAt());
        verify(grantRevocation, times(1)).revokeAssociatedGrants(eq(response.getQrId()), any());
    }

    @Test
    void simultaneousQrGenerationsLeaveOnlyOneActiveToken() throws Exception {
        EmergencyProfileResponse profile = createProfile();
        CountDownLatch start = new CountDownLatch(1);
        QrResponse first;
        QrResponse second;
        try (var pool = Executors.newFixedThreadPool(2)) {
            var a = pool.submit(() -> {
                start.await();
                return createQr("concurrent-a");
            });
            var b = pool.submit(() -> {
                start.await();
                return createQr("concurrent-b");
            });
            start.countDown();
            first = a.get(20, TimeUnit.SECONDS);
            second = b.get(20, TimeUnit.SECONDS);
        }
        assertNotEquals(first.getQrId(), second.getQrId());
        assertEquals(2, tokens.count());
        Long activeId = tokens.findByEmergencyProfileIdAndStatus(profile.getEmergencyProfileId(), EmergencyQrStatus.ACTIVE)
                .orElseThrow().getQrId();
        Long revokedId = activeId.equals(first.getQrId()) ? second.getQrId() : first.getQrId();
        assertEquals(EmergencyQrStatus.REVOKED, tokens.findById(revokedId).orElseThrow().getStatus());
        verify(grantRevocation).revokeAssociatedGrants(eq(revokedId), any());
    }

    @Test
    void databasePartialIndexRejectsSecondActiveToken() {
        EmergencyProfileResponse profile = createProfile();
        createQr("first");
        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO \"emergencyQrTokens\" (emergency_profile_id, token_hash, expires_at, status) VALUES (?, ?, ?, ?)",
                profile.getEmergencyProfileId(), "a".repeat(64), OffsetDateTime.now().plusHours(1), "ACTIVE"));
        assertEquals(1, tokens.count());
    }

    @Test
    void crossPatientRevocationIsDeniedAndLeavesTokenActive() {
        createProfile();
        QrResponse response = createQr("generate");
        when(integration.currentUserId()).thenReturn(2L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> qrService.revokeQr(response.getQrId(), "denied")).getStatus());
        assertEquals(EmergencyQrStatus.ACTIVE, tokens.findById(response.getQrId()).orElseThrow().getStatus());
        verify(integration).audit(eq(2L), eq(1L), eq("EMERGENCY_QR"), eq(response.getQrId()),
                eq("EMERGENCY_QR_REVOKE"), eq("DENIED"), anyString(), eq("denied"));
        verifyNoInteractions(grantRevocation);
    }

    @Test
    void failedGrantRevocationRollsBackTokenRotation() {
        createProfile();
        QrResponse first = createQr("generate");
        doThrow(new IllegalStateException("Synthetic grant failure")).when(grantRevocation)
                .revokeAssociatedGrants(eq(first.getQrId()), any());
        assertThrows(IllegalStateException.class, () -> createQr("failed-rotation"));
        assertEquals(1, tokens.count());
        assertEquals(EmergencyQrStatus.ACTIVE, tokens.findById(first.getQrId()).orElseThrow().getStatus());
    }

    @Test
    void failedGrantRevocationRollsBackExplicitRevocation() {
        createProfile();
        QrResponse first = createQr("generate");
        doThrow(new IllegalStateException("Synthetic grant failure")).when(grantRevocation)
                .revokeAssociatedGrants(eq(first.getQrId()), any());
        assertThrows(IllegalStateException.class, () -> qrService.revokeQr(first.getQrId(), "failed-revoke"));
        EmergencyQrToken token = tokens.findById(first.getQrId()).orElseThrow();
        assertEquals(EmergencyQrStatus.ACTIVE, token.getStatus());
        assertNull(token.getRevokedAt());
    }

    private boolean saveAfterStart(CountDownLatch start, Integer version, String requestId) throws InterruptedException {
        start.await();
        try {
            profileService.saveProfile(1L, request(version), requestId);
            return true;
        } catch (RecordException ex) {
            assertEquals(HttpStatus.CONFLICT, ex.getStatus());
            return false;
        } catch (DataIntegrityViolationException | OptimisticLockingFailureException ex) {
            return false;
        }
    }

    private EmergencyProfileResponse createProfile() {
        return profileService.saveProfile(1L, request(null), "create-profile");
    }

    private EmergencyProfileRequest request(Integer version) {
        return new EmergencyProfileRequest("O+", "Synthetic allergy", "Synthetic condition", "Synthetic medication",
                "Synthetic emergency note", version);
    }

    private QrResponse createQr(String requestId) {
        return qrService.createQr(1L, new QrCreateRequest(OffsetDateTime.now().plusMinutes(30)), requestId);
    }

    private String decode(QrResponse response) throws Exception {
        try (ByteArrayInputStream input = new ByteArrayInputStream(Base64.getDecoder().decode(response.getQrImageBase64()))) {
            BufferedImage image = ImageIO.read(input);
            assertNotNull(image);
            int width = image.getWidth();
            int height = image.getHeight();
            int[] pixels = image.getRGB(0, 0, width, height, null, 0, width);
            var source = new RGBLuminanceSource(width, height, pixels);
            // The generated PNG contains a pure QR symbol; test its payload without camera-location heuristics.
            return new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(source)),
                    Map.of(DecodeHintType.PURE_BARCODE, Boolean.TRUE)).getText();
        }
    }
}
