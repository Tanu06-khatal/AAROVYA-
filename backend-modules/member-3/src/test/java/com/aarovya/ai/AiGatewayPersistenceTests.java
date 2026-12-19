package com.aarovya.ai;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import com.aarovya.ai.client.AiClient;
import com.aarovya.ai.dto.internal.*;
import com.aarovya.ai.dto.request.*;
import com.aarovya.ai.dto.response.*;
import com.aarovya.ai.enums.*;
import com.aarovya.ai.integration.*;
import com.aarovya.ai.repository.*;
import com.aarovya.ai.service.AiGatewayService;
import com.aarovya.record.dto.request.RecordUploadRequest;
import com.aarovya.record.dto.response.RecordResponse;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.*;
import com.aarovya.record.service.MedicalRecordService;

@SpringBootTest
@EnabledIfEnvironmentVariable(named = "AAROVYA_RECORD_TEST_DB_URL",
        matches = "jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/aarovya_record_test")
class AiGatewayPersistenceTests {
    private static final Path STORAGE = Path.of(System.getProperty("java.io.tmpdir"), "aarovya-ai-test-" + UUID.randomUUID());
    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("AAROVYA_RECORD_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("AAROVYA_RECORD_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("AAROVYA_RECORD_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.enabled", () -> true);
        registry.add("spring.flyway.locations", () -> "classpath:db/record-test-fixtures,classpath:db/member3-pending");
        registry.add("aarovya.storage.root", () -> STORAGE.toString());
        registry.add("aarovya.ai.manifest-secret", () -> "synthetic-manifest-signing-secret-123456");
    }

    @Autowired private AiGatewayService service;
    @Autowired private MedicalRecordService medical;
    @Autowired private AiJobRepository jobs;
    @Autowired private AiConversationRepository conversations;
    @Autowired private JdbcTemplate jdbc;
    @MockitoBean private RecordIntegration authorization;
    @MockitoBean private RecordMalwareScanner scanner;
    @MockitoBean private AiClient client;
    @MockitoBean private AiSourceHandoff handoff;
    @MockitoBean private AiReadIntegration reads;
    private Long recordId;
    private Long versionId;

    @BeforeEach
    void setup() {
        clearRows();
        when(authorization.currentUserId()).thenReturn(1L);
        when(authorization.mayAccessPatient(eq(1L), eq(1L), any())).thenReturn(true);
        when(authorization.mayAccessRecord(eq(1L), eq(1L), anyLong(), any())).thenReturn(true);
        when(scanner.isClean(any())).thenReturn(true);
        when(handoff.prepareScopedReference(anyLong(), anyLong(), any(), any(), anyString()))
                .thenReturn("syntheticScopedRef_123");
        when(client.submit(any())).thenAnswer(call -> new AiStatusResponse(
                ((AiSubmitRequest) call.getArgument(0)).getJobId(), AiJobStatus.QUEUED, List.of(), null));
        RecordResponse record = medical.uploadRecord(1L,
                new RecordUploadRequest("Synthetic report", "LAB_REPORT", "Synthetic", LocalDate.now(), "PATIENT_UPLOAD"),
                new MockMultipartFile("file", "synthetic.pdf", "application/pdf",
                        "%PDF-1.4 synthetic only".getBytes(StandardCharsets.UTF_8)), "seed");
        recordId = record.getRecordId();
        versionId = medical.listVersions(recordId, 0, 20, "seed").getContent().getFirst().getRecordVersionId();
    }

    @AfterEach
    void clearRows() {
        jdbc.update("DELETE FROM \"aiJobs\"");
        jdbc.update("DELETE FROM \"aiConversations\"");
        jdbc.update("DELETE FROM \"medicalTimeline\"");
        jdbc.update("DELETE FROM \"recordVersions\"");
        jdbc.update("DELETE FROM \"medicalRecords\"");
    }

    @AfterAll
    static void cleanStorage() throws Exception {
        if (Files.isDirectory(STORAGE)) {
            try (var paths = Files.list(STORAGE)) {
                for (Path path : paths.toList()) Files.delete(path);
            }
            Files.delete(STORAGE);
        }
    }

    @Test
    void jobCreationAndMonotonicPolling() {
        AiJobResponse queued = create();
        assertEquals(AiJobStatus.QUEUED, queued.getStatus());
        verify(client).submit(argThat(request -> request.getJobId().equals(queued.getJobId().toString())
                && request.getTaskType().equals("EXTRACTION")
                && request.getSourceManifest().getRecordVersionIds().equals(List.of(versionId.toString()))
                && request.getSourceManifest().getSignature().length() == 43
                && request.getSourceManifest().getBinding().equals("JOB:" + queued.getJobId())));
        String id = queued.getJobId().toString();
        when(client.getJob(id)).thenReturn(new AiStatusResponse(id, AiJobStatus.RUNNING, List.of(), null),
                new AiStatusResponse(id, AiJobStatus.QUEUED, List.of(), null),
                new AiStatusResponse(id, AiJobStatus.COMPLETED, List.of("7"), null));
        assertEquals(AiJobStatus.RUNNING, service.getJob(queued.getJobId(), "poll").getStatus());
        assertEquals(AiJobStatus.RUNNING, service.getJob(queued.getJobId(), "poll").getStatus());
        assertNotNull(service.getJob(queued.getJobId(), "poll").getCompletedAt());
        assertEquals(AiJobStatus.COMPLETED, service.getJob(queued.getJobId(), "poll").getStatus());
        verify(client, times(3)).getJob(id);
    }

    @Test
    void unauthorizedAndMismatchedSourcesDeniedBeforeDispatch() {
        when(authorization.mayAccessRecord(1L, 1L, recordId, RecordPermission.AI_SOURCE)).thenReturn(false);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, this::create).getStatus());
        when(authorization.mayAccessRecord(1L, 1L, recordId, RecordPermission.AI_SOURCE)).thenReturn(true);
        RecordResponse other = medical.uploadRecord(1L,
                new RecordUploadRequest("Other synthetic", "LAB_REPORT", "Synthetic", LocalDate.now(), "PATIENT_UPLOAD"),
                new MockMultipartFile("file", "other.pdf", "application/pdf", "%PDF-1.4 other".getBytes()), "seed");
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.createJob(other.getRecordId(),
                new AiJobRequest(versionId, AiTaskType.OCR, "en"), "mismatch")).getStatus());
        verify(client, never()).submit(any());
        assertEquals(0, jobs.count());
    }

    @Test
    void ambiguousDispatchKeepsOriginalJobAndBlocksDuplicate() {
        doThrow(AiClient.unavailable()).when(client).submit(any());
        AiJobResponse job = create();
        assertEquals(AiJobStatus.QUEUED, job.getStatus());
        assertEquals("AI_DISPATCH_UNCONFIRMED", job.getErrorCode());
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class, this::create).getStatus());
        assertEquals(1, jobs.count());
        when(client.getJob(job.getJobId().toString())).thenThrow(AiClient.unavailable());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.getJob(job.getJobId(), "poll")).getStatus());
        verify(client, times(1)).submit(any());
    }

    @Test
    void concurrentCreationDispatchesOnlyOnce() throws Exception {
        try (var executor = Executors.newFixedThreadPool(2)) {
            CountDownLatch start = new CountDownLatch(1);
            Callable<Boolean> task = () -> {
                start.await();
                try { create(); return true; }
                catch (RecordException e) { assertEquals(HttpStatus.CONFLICT, e.getStatus()); return false; }
            };
            Future<Boolean> first = executor.submit(task);
            Future<Boolean> second = executor.submit(task);
            start.countDown();
            assertNotEquals(first.get(15, TimeUnit.SECONDS), second.get(15, TimeUnit.SECONDS));
        }
        assertEquals(1, jobs.count());
        verify(client, times(1)).submit(any());
    }

    @Test
    void consentRevokedDuringPollSuppressesResponse() {
        AiJobResponse job = create();
        when(client.getJob(job.getJobId().toString())).thenAnswer(call -> {
            when(authorization.mayAccessRecord(1L, 1L, recordId, RecordPermission.AI_SOURCE)).thenReturn(false);
            return new AiStatusResponse(job.getJobId().toString(), AiJobStatus.COMPLETED, List.of("7"), null);
        });
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> service.getJob(job.getJobId(), "poll")).getStatus());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> service.artifacts(recordId, 0, 20, "artifacts")).getStatus());
        verify(reads, never()).findArtifacts(any());
    }

    @Test
    void conversationPatientOwnershipAndArchive() {
        AiConversationResponse conversation = conversation();
        assertEquals("mr", conversation.getLanguage());
        when(authorization.currentUserId()).thenReturn(2L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> service.history(conversation.getConversationId(), 0, 20, "history")).getStatus());
        when(authorization.currentUserId()).thenReturn(1L);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.createConversation(
                new AiConversationRequest(2L, "Other patient", "en"), "cross")).getStatus());
        service.archive(conversation.getConversationId(), "archive");
        service.archive(conversation.getConversationId(), "archive");
        assertEquals(AiConversationStatus.ARCHIVED, conversations.findById(conversation.getConversationId()).orElseThrow().getStatus());
        assertEquals(HttpStatus.CONFLICT, assertThrows(RecordException.class,
                () -> service.history(conversation.getConversationId(), 0, 20, "history")).getStatus());
    }

    @Test
    void chatRequiresAllSourcesAndSuppressesRevokedUncitedHistory() {
        Long conversationId = conversation().getConversationId();
        AiSourceDependencies dependencies = new AiSourceDependencies(List.of(versionId.toString()), List.of());
        when(client.chat(any())).thenReturn(new AiChatResponse("9", "Synthetic explanation", List.of(),
                "mock-model", List.of("Educational only"), dependencies));
        assertEquals(9L, service.sendMessage(conversationId,
                new AiMessageRequest("Explain synthetic report", List.of(versionId)), "chat").getMessageId());
        AiMessageResponse message = new AiMessageResponse(9L, "ASSISTANT", "Synthetic explanation", List.of(),
                "mock-model", List.of(), OffsetDateTime.now());
        when(reads.findMessages(conversationId)).thenReturn(List.of(new AiStoredMessage(conversationId, message, dependencies),
                new AiStoredMessage(conversationId, message, null)));
        assertEquals(1, service.history(conversationId, 0, 20, "history").getTotalElements());
        when(authorization.mayAccessRecord(1L, 1L, recordId, RecordPermission.AI_SOURCE)).thenReturn(false);
        assertEquals(0, service.history(conversationId, 0, 20, "history").getTotalElements());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class, () -> service.sendMessage(conversationId,
                new AiMessageRequest("Synthetic", List.of(versionId)), "chat")).getStatus());
        verify(client, times(1)).chat(any());
    }

    @Test
    void chatRejectsMissingOrUnselectedDependency() {
        Long conversationId = conversation().getConversationId();
        when(client.chat(any())).thenReturn(new AiChatResponse("9", "Synthetic", List.of(), "mock", List.of(),
                new AiSourceDependencies(List.of(), List.of())));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.sendMessage(conversationId, new AiMessageRequest("Synthetic", List.of(versionId)), "chat"))
                .getStatus());
    }

    @Test
    void completedArtifactsAreScopedAndPaged() {
        AiJobResponse job = create();
        when(client.getJob(job.getJobId().toString())).thenReturn(
                new AiStatusResponse(job.getJobId().toString(), AiJobStatus.COMPLETED, List.of("7", "8"), null));
        service.getJob(job.getJobId(), "poll");
        com.fasterxml.jackson.databind.JsonNode synthetic = com.fasterxml.jackson.databind.node.TextNode.valueOf("Synthetic");
        OffsetDateTime timestamp = OffsetDateTime.now();
        AiArtifactResponse first = new AiArtifactResponse(7L, job.getJobId(), "EXTRACTION", synthetic, "mock", "hi", "UNREVIEWED", timestamp);
        AiArtifactResponse second = new AiArtifactResponse(8L, job.getJobId(), "EXTRACTION", synthetic, "mock", "hi", "UNREVIEWED", timestamp.plusSeconds(1));
        when(reads.findArtifacts(List.of(job.getJobId()))).thenReturn(List.of(first, second));
        var page = service.artifacts(recordId, 0, 1, "artifacts");
        assertEquals(2, page.getTotalElements());
        assertEquals(8L, page.getContent().getFirst().getArtifactId());
        when(reads.findArtifacts(List.of(job.getJobId()))).thenReturn(List.of(
                new AiArtifactResponse(9L, job.getJobId() + 1, "OCR", synthetic, "mock", "hi", "UNREVIEWED", timestamp)));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.artifacts(recordId, 0, 20, "artifacts")).getStatus());
        when(reads.findArtifacts(List.of(job.getJobId()))).thenReturn(List.of(
                new AiArtifactResponse(9L, job.getJobId(), "UNKNOWN", synthetic, "mock", "hi", "UNREVIEWED", timestamp)));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.artifacts(recordId, 0, 20, "artifacts")).getStatus());
    }

    @Test
    void consentRevokedDuringChatNeverReturnsResponse() {
        Long conversationId = conversation().getConversationId();
        when(client.chat(any())).thenAnswer(call -> {
            when(authorization.mayAccessRecord(1L, 1L, recordId, RecordPermission.AI_SOURCE)).thenReturn(false);
            return new AiChatResponse("9", "Synthetic explanation", List.of(), "mock", List.of(),
                    new AiSourceDependencies(List.of(versionId.toString()), List.of()));
        });
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(RecordException.class,
                () -> service.sendMessage(conversationId, new AiMessageRequest("Synthetic", List.of(versionId)), "chat"))
                .getStatus());
    }


    @Test
    void explicitRejectionCompletesJobAndPermitsRetry() {
        doThrow(new com.aarovya.ai.client.AiDispatchRejectedException(HttpStatus.TOO_MANY_REQUESTS,
                "AI_RATE_LIMIT", "AI service rate limit reached.")).when(client).submit(any());
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, assertThrows(RecordException.class, this::create).getStatus());
        var failed = jobs.findAll().getFirst();
        assertEquals(AiJobStatus.FAILED, failed.getStatus());
        assertEquals("AI_RATE_LIMIT", failed.getErrorCode());
        assertNotNull(failed.getCompletedAt());
        doAnswer(call -> {
            AiSubmitRequest request = call.getArgument(0);
            return new AiStatusResponse(request.getJobId(), AiJobStatus.QUEUED, List.of(), null);
        }).when(client).submit(any());
        assertEquals(AiJobStatus.QUEUED, create().getStatus());
        assertEquals(2, jobs.count());
    }

    @Test
    void historyRechecksEarlierUncitedSourcesAndPropagatesDependencyOutage() {
        Long conversationId = conversation().getConversationId();
        AiSourceDependencies deps = new AiSourceDependencies(List.of(versionId.toString()), List.of());
        AiMessageResponse one = new AiMessageResponse(9L, "ASSISTANT", "Synthetic", List.of(), "mock", List.of(), OffsetDateTime.now());
        AiMessageResponse two = new AiMessageResponse(10L, "ASSISTANT", "Synthetic", List.of(), "mock", List.of(), OffsetDateTime.now());
        when(reads.findMessages(conversationId)).thenReturn(List.of(
                new AiStoredMessage(conversationId, one, deps), new AiStoredMessage(conversationId, two, deps)));
        when(authorization.mayAccessRecord(1L, 1L, recordId, RecordPermission.AI_SOURCE))
                .thenReturn(true, true, false, false);
        assertEquals(0, service.history(conversationId, 0, 20, "history").getTotalElements());
        when(authorization.mayAccessRecord(1L, 1L, recordId, RecordPermission.AI_SOURCE))
                .thenThrow(AiClient.unavailable());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> service.history(conversationId, 0, 20, "history")).getStatus());
    }

    private AiJobResponse create() {
        return service.createJob(recordId, new AiJobRequest(versionId, AiTaskType.EXTRACT, "hi"), "job");
    }

    private AiConversationResponse conversation() {
        return service.createConversation(new AiConversationRequest(1L, "Synthetic conversation", "mr"), "conversation");
    }
}

