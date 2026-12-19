package com.aarovya.record;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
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
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.aarovya.record.dto.request.AuthenticityReviewRequest;
import com.aarovya.record.dto.request.RecordShareRequest;
import com.aarovya.record.dto.request.RecordUploadRequest;
import com.aarovya.record.dto.response.RecordConsentResponse;
import com.aarovya.record.dto.response.RecordResponse;
import com.aarovya.record.dto.response.RecordVersionResponse;
import com.aarovya.record.enums.AuthenticityStatus;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.integration.RecordMalwareScanner;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.record.service.MedicalRecordService;
import com.aarovya.timeline.service.MedicalTimelineService;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@EnabledIfEnvironmentVariable(named = "AAROVYA_RECORD_TEST_DB_URL",
        matches = "jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/aarovya_record_test")
class MedicalRecordPersistenceTests {

    private static final Path STORAGE = Path.of(System.getProperty("java.io.tmpdir"), "aarovya-record-test-" + UUID.randomUUID());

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
    private MedicalRecordService service;

    @Autowired
    private MedicalRecordRepository records;

    @Autowired
    private RecordVersionRepository versions;

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean
    private RecordIntegration integration;

    @MockitoBean
    private MedicalTimelineService timeline;

    @MockitoBean
    private RecordMalwareScanner scanner;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("DELETE FROM \"medicalTimeline\"");
        jdbc.update("DELETE FROM \"recordVersions\"");
        jdbc.update("DELETE FROM \"medicalRecords\"");
        clearStorage();
        when(integration.currentUserId()).thenReturn(1L);
        when(integration.mayAccessPatient(anyLong(), anyLong(), any())).thenReturn(true);
        when(integration.mayAccessRecord(anyLong(), anyLong(), anyLong(), any())).thenReturn(true);
        when(scanner.isClean(any(Path.class))).thenReturn(true);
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
    void uploadsListsReadsAndDownloadsPersistedRecord() throws Exception {
        RecordResponse record = upload("Synthetic record");
        assertEquals(1, records.count());
        assertEquals(record.getRecordId(), service.getRecord(record.getRecordId(), "read").getRecordId());
        assertEquals(1, service.listRecords(1L, "LAB_REPORT", 0, 20, "list").getTotalElements());
        RecordVersionResponse version = service.listVersions(record.getRecordId(), 0, 20, "versions").getContent().getFirst();
        assertEquals(1, version.getVersionNumber());
        assertEquals(AuthenticityStatus.UNVERIFIED, version.getAuthenticityStatus());
        try (var input = service.downloadVersion(version.getRecordVersionId(), "download").getResource().getInputStream()) {
            assertArrayEquals(file("first").getBytes(), input.readAllBytes());
        }
        verify(timeline).recordEvent(eq(1L), eq(record.getRecordId()), eq(version.getRecordVersionId()),
                eq("RECORD_UPLOADED"), eq("Synthetic record"), any());
    }

    @Test
    void versionUpdatesPreserveOriginalAndReviewOnlyAuthenticity() throws Exception {
        RecordResponse record = upload("Synthetic record");
        RecordVersionResponse old = service.listVersions(record.getRecordId(), 0, 20, "list").getContent().getFirst();
        RecordVersionResponse next = service.uploadVersion(record.getRecordId(), file("second"), "version");
        assertEquals(2, next.getVersionNumber());
        assertNotEquals(old.getChecksum(), next.getChecksum());
        RecordVersionResponse reviewed = service.reviewAuthenticity(record.getRecordId(),
                new AuthenticityReviewRequest(old.getRecordVersionId(), AuthenticityStatus.VERIFIED, "Synthetic review"), "review");
        assertEquals(AuthenticityStatus.VERIFIED, reviewed.getAuthenticityStatus());
        assertEquals(old.getChecksum(), reviewed.getChecksum());
        try (var input = service.downloadVersion(old.getRecordVersionId(), "download").getResource().getInputStream()) {
            assertArrayEquals(file("first").getBytes(), input.readAllBytes());
        }
        assertEquals(2, versions.count());
        assertEquals(2, fileCount());
    }

    @Test
    void recordListingFiltersAuthorizationBeforePaging() {
        RecordResponse visible = upload("Visible");
        RecordResponse hidden = upload("Hidden");
        when(integration.mayAccessRecord(1L, 1L, hidden.getRecordId(), RecordPermission.READ)).thenReturn(false);
        var page = service.listRecords(1L, null, 0, 1, "list");
        assertEquals(1, page.getTotalElements());
        assertEquals(visible.getRecordId(), page.getContent().getFirst().getRecordId());
    }

    @Test
    void crossPatientUploadIsDeniedAndAudited() throws Exception {
        when(integration.mayAccessPatient(1L, 2L, RecordPermission.UPLOAD)).thenReturn(false);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> service.uploadRecord(2L, request("Denied"), file("x"), "cross-patient")).getStatus());
        assertEquals(0, records.count());
        assertEquals(0, fileCount());
        verify(integration).audit(eq(1L), eq(2L), eq("MEDICAL_RECORD"), isNull(), eq("RECORD_UPLOAD"), eq("DENIED"),
                anyString(), eq("cross-patient"));
    }

    @Test
    void expiredConsentMockDeniesDownload() {
        assertConsentDenied("expired-consent");
    }

    @Test
    void revokedConsentMockDeniesDownload() {
        assertConsentDenied("revoked-consent");
    }

    private void assertConsentDenied(String requestId) {
        RecordResponse record = upload("Synthetic record");
        RecordVersionResponse version = service.listVersions(record.getRecordId(), 0, 20, "list").getContent().getFirst();
        when(integration.currentUserId()).thenReturn(2L);
        // Simulate the shared consent service reporting an active grant and later an expired or revoked grant.
        when(integration.mayAccessRecord(2L, 1L, record.getRecordId(), RecordPermission.DOWNLOAD)).thenReturn(true, false);
        assertNotNull(service.downloadVersion(version.getRecordVersionId(), "active-consent"));
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(RecordException.class,
                () -> service.downloadVersion(version.getRecordVersionId(), requestId)).getStatus());
        verify(integration).audit(eq(2L), eq(1L), eq("MEDICAL_RECORD"), eq(record.getRecordId()), eq("RECORD_DOWNLOAD"), eq("DENIED"),
                anyString(), eq(requestId));
    }

    @Test
    void sharingDelegatesToMemberOne() {
        RecordResponse record = upload("Synthetic record");
        var permissions = new ObjectMapper().createObjectNode().put("read", true);
        RecordShareRequest share = new RecordShareRequest(2L, "Synthetic review", permissions, OffsetDateTime.now().plusHours(1));
        RecordConsentResponse consent = new RecordConsentResponse();
        consent.setConsentId(9L);
        consent.setPatientId(1L);
        consent.setRecordId(record.getRecordId());
        consent.setRecipientId(2L);
        consent.setGrantedBy(1L);
        consent.setStatus("ACTIVE");
        consent.setExpiresAt(share.getExpiresAt());
        consent.setPermissions(share.getPermissions());
        when(integration.grantConsent(1L, 1L, record.getRecordId(), share)).thenReturn(consent);
        assertEquals(9L, service.shareRecord(record.getRecordId(), share, "share").getConsentId());
        verify(integration).grantConsent(1L, 1L, record.getRecordId(), share);
        consent.setPatientId(2L);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.shareRecord(record.getRecordId(), share, "mismatched")).getStatus());
    }

    @Test
    void databaseRejectsOversizeAndUnsupportedVersionMetadata() {
        Long recordId = upload("Synthetic").getRecordId();
        String sql = "INSERT INTO \"recordVersions\" (record_id, version_number, file_name, storage_key, file_type, file_size, checksum, authenticity_status, created_by) VALUES (?,2,'synthetic.pdf',?,?,?,?,'UNVERIFIED',1)";
        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(sql, recordId,
                java.util.UUID.randomUUID().toString(), "application/pdf", 20971521L, "a".repeat(64)));
        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(sql, recordId,
                java.util.UUID.randomUUID().toString(), "text/plain", 100L, "a".repeat(64)));
        assertEquals(1L, versions.count());
    }

    @Test
    void simultaneousUploadsGetUniqueVersionNumbers() throws Exception {
        RecordResponse record = upload("Synthetic record");
        CountDownLatch start = new CountDownLatch(1);
        try (var pool = Executors.newFixedThreadPool(2)) {
            var first = pool.submit(() -> {
                start.await();
                return service.uploadVersion(record.getRecordId(), file("second-a"), "concurrent-a");
            });
            var second = pool.submit(() -> {
                start.await();
                return service.uploadVersion(record.getRecordId(), file("second-b"), "concurrent-b");
            });
            start.countDown();
            var numbers = List.of(first.get(20, TimeUnit.SECONDS).getVersionNumber(), second.get(20, TimeUnit.SECONDS).getVersionNumber());
            assertTrue(numbers.containsAll(List.of(2, 3)));
        }
        assertEquals(3, versions.count());
        assertEquals(3, fileCount());
    }

    @Test
    void databaseFailureRollsBackAndRemovesStagedFile() throws Exception {
        when(integration.currentUserId()).thenReturn(999L);
        assertThrows(DataIntegrityViolationException.class, () -> upload("Invalid uploader"));
        assertEquals(0, records.count());
        assertEquals(0, versions.count());
        assertEquals(0, fileCount());
    }

    @Test
    void failedTimelineRollsBackBothRowsAndFile() throws Exception {
        doThrow(new IllegalStateException("Synthetic timeline failure")).when(timeline)
                .recordEvent(anyLong(), anyLong(), anyLong(), anyString(), anyString(), any());
        assertThrows(IllegalStateException.class, () -> upload("Timeline failure"));
        assertEquals(0, records.count());
        assertEquals(0, versions.count());
        assertEquals(0, fileCount());
    }

    @Test
    void scannerRejectionRemovesFileAndPreventsPublication() throws Exception {
        when(scanner.isClean(any(Path.class))).thenReturn(false);
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class, () -> upload("Rejected")).getStatus());
        assertEquals(0, records.count());
        assertEquals(0, versions.count());
        assertEquals(0, fileCount());
    }

    @Test
    void invalidSignatureNeverPublishesMetadata() throws Exception {
        MockMultipartFile invalid = new MockMultipartFile("file", "invalid.pdf", "application/pdf", new byte[] {1, 2, 3});
        assertEquals(HttpStatus.UNSUPPORTED_MEDIA_TYPE, assertThrows(RecordException.class,
                () -> service.uploadRecord(1L, request("Invalid"), invalid, "invalid-file")).getStatus());
        assertEquals(0, records.count());
        assertEquals(0, versions.count());
        assertEquals(0, fileCount());
    }

    @Test
    void databaseRejectsChangingAnExistingVersionChecksum() {
        RecordResponse record = upload("Immutable version");
        RecordVersionResponse version = service.listVersions(record.getRecordId(), 0, 20, "list").getContent().getFirst();
        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "UPDATE \"recordVersions\" SET checksum = ? WHERE record_version_id = ?",
                "a".repeat(64), version.getRecordVersionId()));
        assertEquals(version.getChecksum(), versions.findById(version.getRecordVersionId()).orElseThrow().getChecksum());
    }

    private RecordResponse upload(String title) {
        return service.uploadRecord(1L, request(title), file("first"), "upload");
    }

    private RecordUploadRequest request(String title) {
        return new RecordUploadRequest(title, "LAB_REPORT", "Synthetic data", LocalDate.of(2026, 12, 1), "PATIENT_UPLOAD");
    }

    private MockMultipartFile file(String content) {
        return new MockMultipartFile("file", "synthetic.pdf", "application/pdf",
                ("%PDF-1.7\n" + content).getBytes(StandardCharsets.UTF_8));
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
