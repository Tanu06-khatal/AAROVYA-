package com.aarovya.timeline;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.support.TransactionTemplate;

import com.aarovya.record.dto.request.RecordUploadRequest;
import com.aarovya.record.dto.response.RecordResponse;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.integration.RecordMalwareScanner;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.record.service.MedicalRecordService;
import com.aarovya.timeline.dto.response.TimelineResponse;
import com.aarovya.timeline.repository.MedicalTimelineRepository;
import com.aarovya.timeline.service.MedicalTimelineService;

@SpringBootTest
@EnabledIfEnvironmentVariable(named = "AAROVYA_RECORD_TEST_DB_URL",
        matches = "jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/aarovya_record_test")
class MedicalTimelinePersistenceTests {

    private static final Path STORAGE = Path.of(System.getProperty("java.io.tmpdir"), "aarovya-timeline-test-" + UUID.randomUUID());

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
    private MedicalTimelineService service;

    @Autowired
    private MedicalRecordService recordService;

    @Autowired
    private MedicalTimelineRepository timeline;

    @Autowired
    private MedicalRecordRepository records;

    @Autowired
    private RecordVersionRepository versions;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private TransactionTemplate transaction;

    @MockitoBean
    private RecordIntegration integration;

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
    void recordUploadAutomaticallyCreatesTimelineEvent() {
        LocalDate recordDate = LocalDate.of(2026, 12, 1);
        RecordResponse record = upload(1L, "Synthetic report", recordDate);
        assertEquals(1, timeline.count());
        TimelineResponse event = service.getTimeline(1L, null, null, 0, 20, "timeline").getContent().getFirst();
        assertEquals(1L, event.getPatientId());
        assertEquals(record.getRecordId(), event.getRecordId());
        assertEquals("RECORD_UPLOADED", event.getEventType());
        assertEquals("Synthetic report", event.getTitle());
        assertNull(event.getDescription());
        assertEquals(recordDate.atStartOfDay().toInstant(ZoneOffset.UTC), event.getEventDate().toInstant());
        assertNotNull(event.getCreatedAt());
        assertNotNull(event.getUpdatedAt());
    }

    @Test
    void newVersionCreatesSecondEventWithoutChangingPreviousEvent() {
        RecordResponse record = upload(1L, "Synthetic report", LocalDate.now(ZoneOffset.UTC).minusDays(1));
        TimelineResponse original = service.getTimeline(1L, null, null, 0, 20, "before").getContent().getFirst();
        recordService.uploadVersion(record.getRecordId(), file("second"), "version");
        var events = service.getTimeline(1L, null, null, 0, 20, "after").getContent();
        assertEquals(2, events.size());
        assertEquals("RECORD_VERSION_UPLOADED", events.getFirst().getEventType());
        assertEquals(record.getRecordId(), events.getFirst().getRecordId());
        assertEquals(original.getTimelineId(), events.getLast().getTimelineId());
        assertEquals(original.getEventDate().toInstant(), events.getLast().getEventDate().toInstant());
        assertEquals(2, versions.count());
    }

    @Test
    void sortsByNewestEventDateThenTimelineId() {
        upload(1L, "Older", LocalDate.of(2026, 12, 1));
        upload(1L, "First same day", LocalDate.of(2026, 12, 3));
        upload(1L, "Second same day", LocalDate.of(2026, 12, 3));
        upload(1L, "Between", LocalDate.of(2026, 12, 2));
        var events = service.getTimeline(1L, null, null, 0, 20, "order").getContent();
        assertEquals(List.of("Second same day", "First same day", "Between", "Older"),
                events.stream().map(TimelineResponse::getTitle).toList());
    }

    @Test
    void dateFiltersIncludeEntireUtcEndDateAndSupportOneSidedRanges() {
        allowClinicalEvents();
        clinical("Prior", "2026-11-30T23:59:59Z");
        clinical("Start", "2026-12-01T00:00:00Z");
        clinical("End", "2026-12-01T23:59:59.999999Z");
        clinical("Next", "2026-12-02T00:00:00Z");
        LocalDate date = LocalDate.of(2026, 12, 1);
        var sameDay = service.getTimeline(1L, date, date, 0, 20, "range").getContent();
        assertEquals(List.of("End", "Start"), sameDay.stream().map(TimelineResponse::getTitle).toList());
        assertEquals(3, service.getTimeline(1L, date, null, 0, 20, "from").getTotalElements());
        assertEquals(3, service.getTimeline(1L, null, date, 0, 20, "to").getTotalElements());
    }

    @Test
    void invalidPaginationAndReversedDatesReturn400() {
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class,
                () -> service.getTimeline(1L, null, null, -1, 20, "bad-page")).getStatus());
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class,
                () -> service.getTimeline(1L, null, null, 0, 101, "bad-size")).getStatus());
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class,
                () -> service.getTimeline(1L, LocalDate.of(2026, 12, 2), LocalDate.of(2026, 12, 1), 0, 20, "bad-range")).getStatus());
    }

    @Test
    void filtersRecordPermissionBeforePageAndTotalCalculation() {
        LocalDate date = LocalDate.of(2026, 12, 1);
        RecordResponse oldest = upload(1L, "Oldest visible", date);
        RecordResponse hidden = upload(1L, "Hidden", date.plusDays(1));
        RecordResponse newest = upload(1L, "Newest visible", date.plusDays(2));
        when(integration.mayAccessRecord(1L, 1L, hidden.getRecordId(), RecordPermission.READ)).thenReturn(false);
        var first = service.getTimeline(1L, null, null, 0, 1, "first");
        var second = service.getTimeline(1L, null, null, 1, 1, "second");
        var third = service.getTimeline(1L, null, null, 2, 1, "third");
        assertEquals(2, first.getTotalElements());
        assertEquals(newest.getRecordId(), first.getContent().getFirst().getRecordId());
        assertEquals(oldest.getRecordId(), second.getContent().getFirst().getRecordId());
        assertEquals(2, third.getTotalElements());
        assertTrue(third.isEmpty());
    }

    @Test
    void emptyTimelineReturnsEmptyPage() {
        upload(1L, "Other patient", LocalDate.of(2026, 12, 1));
        var events = service.getTimeline(2L, null, null, 0, 20, "empty");
        assertEquals(0, events.getTotalElements());
        assertTrue(events.isEmpty());
    }

    @Test
    void crossPatientAccessIsDeniedAndAudited() {
        upload(2L, "Synthetic report", LocalDate.of(2026, 12, 1));
        when(integration.mayAccessPatient(1L, 2L, RecordPermission.TIMELINE_READ)).thenReturn(false);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> service.getTimeline(2L, null, null, 0, 20, "cross-patient")).getStatus());
        verify(integration).audit(eq(1L), eq(2L), eq("MEDICAL_TIMELINE"), isNull(), eq("TIMELINE_READ"), eq("DENIED"),
                anyString(), eq("cross-patient"));
    }

    @Test
    void revokedRecordConsentRemovesLinkedEventsFromPageAndTotal() {
        RecordResponse record = upload(1L, "Synthetic report", LocalDate.of(2026, 12, 1));
        when(integration.currentUserId()).thenReturn(2L);
        when(integration.mayAccessRecord(2L, 1L, record.getRecordId(), RecordPermission.READ)).thenReturn(true, false);
        assertEquals(1, service.getTimeline(1L, null, null, 0, 20, "active-consent").getTotalElements());
        var revoked = service.getTimeline(1L, null, null, 0, 20, "revoked-consent");
        assertTrue(revoked.isEmpty());
        assertEquals(0, revoked.getTotalElements());
    }

    @Test
    void authorizedPatientGuardianAndDoctorUseSharedPermissionCheck() {
        upload(1L, "Synthetic report", LocalDate.of(2026, 12, 1));
        for (long actor : List.of(1L, 2L, 3L)) {
            when(integration.currentUserId()).thenReturn(actor);
            assertEquals(1, service.getTimeline(1L, null, null, 0, 20, "authorized-role").getTotalElements());
            verify(integration).mayAccessPatient(actor, 1L, RecordPermission.TIMELINE_READ);
        }
    }

    @Test
    void clinicalEventsRequireTheirOwnCurrentSourcePermission() {
        RecordResponse record = upload(1L, "Synthetic report", LocalDate.of(2026, 12, 1));
        TimelineResponse unlinked = clinical("Future clinical event", "2026-12-02T10:00:00Z");
        TimelineResponse linked = transaction.execute(status -> service.createClinicalEvent(1L, record.getRecordId(), "TEST_CLINICAL", "Linked test event",
                null, OffsetDateTime.parse("2026-12-03T10:00:00Z")));
        assertEquals(1, service.getTimeline(1L, null, null, 0, 20, "no-source-access").getTotalElements());
        when(integration.mayAccessClinicalTimelineEvent(1L, 1L, unlinked.getTimelineId(), null, "TEST_CLINICAL")).thenReturn(true);
        when(integration.mayAccessClinicalTimelineEvent(1L, 1L, linked.getTimelineId(), record.getRecordId(), "TEST_CLINICAL")).thenReturn(true);
        assertEquals(3, service.getTimeline(1L, null, null, 0, 20, "with-source-access").getTotalElements());
        when(integration.mayAccessRecord(1L, 1L, record.getRecordId(), RecordPermission.READ)).thenReturn(false);
        assertEquals(1, service.getTimeline(1L, null, null, 0, 20, "record-access-revoked").getTotalElements());
    }

    @Test
    void serviceAndDatabaseRejectRecordPatientMismatch() {
        RecordResponse record = upload(1L, "Synthetic report", LocalDate.of(2026, 12, 1));
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(RecordException.class, () -> transaction.execute(status -> service.createClinicalEvent(2L,
                record.getRecordId(), "TEST_CLINICAL", "Wrong patient", null, OffsetDateTime.now()))).getStatus());

        assertThrows(DataIntegrityViolationException.class, () -> jdbc.update(
                "INSERT INTO \"medicalTimeline\" (patient_id, record_id, event_type, title, event_date) VALUES (?, ?, ?, ?, ?)",
                2L, record.getRecordId(), "TEST_CLINICAL", "Wrong patient", OffsetDateTime.now()));
        assertEquals(1, timeline.count());
    }

    @Test
    void recordEventRejectsVersionFromDifferentRecord() {
        RecordResponse first = upload(1L, "First", LocalDate.of(2026, 12, 1));
        RecordResponse second = upload(1L, "Second", LocalDate.of(2026, 12, 2));
        Long otherVersion = recordService.listVersions(second.getRecordId(), 0, 20, "versions")
                .getContent().getFirst().getRecordVersionId();
        assertThrows(RecordException.class, () -> transaction.executeWithoutResult(status -> service.recordEvent(1L,
                first.getRecordId(), otherVersion, "RECORD_UPLOADED", "Wrong version", OffsetDateTime.now())));
        assertEquals(2, timeline.count());
    }

    @Test
    void recordEventRequiresExistingTransaction() {
        assertThrows(IllegalTransactionStateException.class, () -> service.createClinicalEvent(1L, null,
                "TEST_CLINICAL", "Synthetic event", null, OffsetDateTime.now()));
        assertThrows(IllegalTransactionStateException.class, () -> service.recordEvent(1L, 1L, 1L,
                "RECORD_UPLOADED", "Synthetic", OffsetDateTime.now()));
        assertEquals(0, timeline.count());
    }

    @Test
    void uploadRollbackRemovesRealTimelineEventRecordVersionAndFile() throws Exception {
        doAnswer(invocation -> {
            assertEquals(1, timeline.count());
            throw new IllegalStateException("Synthetic failure after timeline insert");
        }).when(integration).audit(eq(1L), eq(1L), eq("MEDICAL_RECORD"), anyLong(), eq("RECORD_UPLOAD"), eq("ALLOWED"),
                isNull(), anyString());

        assertThrows(IllegalStateException.class, () -> upload(1L, "Rollback", LocalDate.of(2026, 12, 1)));
        assertEquals(0, timeline.count());
        assertEquals(0, records.count());
        assertEquals(0, versions.count());
        assertEquals(0, fileCount());
    }

    @Test
    void versionRollbackPreservesOriginalTimelineVersionAndFile() throws Exception {
        RecordResponse record = upload(1L, "Synthetic report", LocalDate.of(2026, 12, 1));
        doAnswer(invocation -> {
            assertEquals(2, timeline.count());
            throw new IllegalStateException("Synthetic failure after version event insert");
        }).when(integration).audit(eq(1L), eq(1L), eq("MEDICAL_RECORD"), eq(record.getRecordId()),
                eq("RECORD_WRITE_VERSION"), eq("ALLOWED"), isNull(), anyString());

        assertThrows(IllegalStateException.class, () -> recordService.uploadVersion(record.getRecordId(), file("new"), "rollback"));
        assertEquals(1, timeline.count());
        assertEquals(1, records.count());
        assertEquals(1, versions.count());
        assertEquals(1, fileCount());
    }

    private void allowClinicalEvents() {
        when(integration.mayAccessClinicalTimelineEvent(anyLong(), anyLong(), anyLong(), isNull(), anyString())).thenReturn(true);
    }

    private TimelineResponse clinical(String title, String dateTime) {
        return transaction.execute(status -> service.createClinicalEvent(1L, null, "TEST_CLINICAL", title, "Synthetic", OffsetDateTime.parse(dateTime)));
    }

    private RecordResponse upload(Long patientId, String title, LocalDate date) {
        var request = new RecordUploadRequest(title, "LAB_REPORT", "Synthetic data", date, "PATIENT_UPLOAD");
        return recordService.uploadRecord(patientId, request, file("synthetic"), "upload");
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
