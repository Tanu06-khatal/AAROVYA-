package com.aarovya.ai.service;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.*;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import com.aarovya.ai.client.AiClient;
import com.aarovya.ai.client.AiDispatchRejectedException;
import com.aarovya.ai.dto.internal.*;
import com.aarovya.ai.dto.request.*;
import com.aarovya.ai.dto.response.*;
import com.aarovya.ai.entity.*;
import com.aarovya.ai.enums.*;
import com.aarovya.ai.integration.AiReadIntegration;
import com.aarovya.ai.repository.*;
import com.aarovya.record.entity.*;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.repository.*;

@Service
public class AiGatewayService {
    private final AiJobRepository jobs;
    private final AiConversationRepository conversations;
    private final MedicalRecordRepository records;
    private final RecordVersionRepository versions;
    private final ObjectProvider<RecordIntegration> authorization;
    private final ObjectProvider<AiReadIntegration> reads;
    private final AiClient client;
    private final AiSourceManifestService manifests;
    private final TextChatAuthorization textChatAuthorization;
    private final TransactionTemplate transaction;

    public AiGatewayService(AiJobRepository jobs, AiConversationRepository conversations,
            MedicalRecordRepository records, RecordVersionRepository versions,
            ObjectProvider<RecordIntegration> authorization, ObjectProvider<AiReadIntegration> reads,
            AiClient client, AiSourceManifestService manifests, TextChatAuthorization textChatAuthorization,
            PlatformTransactionManager manager) {
        this.jobs = jobs;
        this.conversations = conversations;
        this.records = records;
        this.versions = versions;
        this.authorization = authorization;
        this.reads = reads;
        this.client = client;
        this.manifests = manifests;
        this.textChatAuthorization = textChatAuthorization;
        transaction = new TransactionTemplate(manager);
        transaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    public AiJobResponse createJob(Long recordId, AiJobRequest request, String requestId) {
        Long actor = actor();
        positive(recordId);
        if (request == null) throw invalid();
        positive(request.getRecordVersionId());
        language(request.getLanguage());
        if (request.getTaskType() == null) throw invalid();
        MedicalRecord record = record(actor, recordId, requestId);
        source(actor, record.getPatientId(), request.getRecordVersionId(), recordId, requestId);
        client.ensureConfigured();
        manifests.ensureConfigured();
        AiJob job = transaction.execute(status -> {
            records.findByIdForUpdate(recordId).orElseThrow(this::missing);
            source(actor, record.getPatientId(), request.getRecordVersionId(), recordId, requestId);
            if (jobs.existsByRecordVersionIdAndRequestedByAndTaskTypeAndStatusIn(request.getRecordVersionId(),
                    actor, request.getTaskType(), List.of(AiJobStatus.QUEUED, AiJobStatus.RUNNING))) {
                audit(actor, record.getPatientId(), "AI_JOB", null, "CREATE", "DENIED", "ACTIVE_JOB_EXISTS", requestId);
                throw new RecordException(HttpStatus.CONFLICT, "AI_JOB_EXISTS", "An active job already exists for this task.");
            }
            AiJob saved = jobs.saveAndFlush(new AiJob(null, request.getRecordVersionId(), actor,
                    request.getTaskType(), AiJobStatus.QUEUED, null, now(), null));
            audit(actor, record.getPatientId(), "AI_JOB", saved.getJobId(), "CREATE", "ALLOWED", null, requestId);
            return saved;
        });
        RecordVersion version;
        AiSourceManifest manifest;
        try {
            version = source(actor, record.getPatientId(), job.getRecordVersionId(), recordId, requestId);
            manifest = manifests.create(record.getPatientId(), List.of(version), requestId, "JOB:" + job.getJobId());
            source(actor, record.getPatientId(), job.getRecordVersionId(), recordId, requestId);
        } catch (RecordException ex) {
            update(job.getJobId(), ex.getStatus() == HttpStatus.FORBIDDEN ? AiJobStatus.CANCELLED : AiJobStatus.FAILED,
                    "AI_HANDOFF_FAILED");
            throw ex;
        }
        try {
            String type = request.getTaskType() == AiTaskType.EXTRACT ? "EXTRACTION" : request.getTaskType().name();
            AiStatusResponse result = client.submit(new AiSubmitRequest(job.getJobId().toString(), type, manifest,
                    request.getLanguage()));
            job = reconcile(job.getJobId(), result);
        } catch (AiDispatchRejectedException ex) {
            update(job.getJobId(), AiJobStatus.FAILED, ex.getCode());
            audit(actor, record.getPatientId(), "AI_JOB", job.getJobId(), "DISPATCH", "DENIED", ex.getCode(), requestId);
            throw ex;
        } catch (RecordException ex) {
            // A timed-out submission may have reached FastAPI. Keep the original identity for polling.
            job = update(job.getJobId(), AiJobStatus.QUEUED, "AI_DISPATCH_UNCONFIRMED");
        }
        source(actor, record.getPatientId(), job.getRecordVersionId(), recordId, requestId);
        return jobResponse(job);
    }

    public AiJobResponse getJob(Long id, String requestId) {
        Long actor = actor();
        positive(id);
        AiJob job = jobs.findById(id).orElseThrow(() -> missing(actor, null, "AI_JOB", id, requestId));
        Long patient = authorizeJob(actor, job, requestId);
        if (!terminal(job.getStatus())) {
            job = reconcile(id, client.getJob(id.toString()));
        }
        authorizeJob(actor, job, requestId);
        audit(actor, patient, "AI_JOB", id, "READ", "ALLOWED", null, requestId);
        return jobResponse(job);
    }

    public Page<AiArtifactResponse> artifacts(Long recordId, int page, int size, String requestId) {
        Long actor = actor();
        positive(recordId);
        MedicalRecord record = record(actor, recordId, requestId);
        checkRecord(actor, record, requestId);
        Pageable pageable = pageable(page, size);
        List<Long> allowedJobs = jobs.findForRecord(recordId, AiJobStatus.COMPLETED).stream()
                .map(AiJob::getJobId).toList();
        List<AiArtifactResponse> result = new ArrayList<>();
        if (!allowedJobs.isEmpty()) {
            List<AiArtifactResponse> data = readAdapter().findArtifacts(allowedJobs);
            if (data == null) throw AiClient.unavailable();
            for (AiArtifactResponse item : data) {
                if (item == null || !allowedJobs.contains(item.getJobId()) || item.getArtifactId() == null
                        || item.getArtifactId() <= 0 || item.getContent() == null || item.getContent().isNull()
                        || item.getCreatedAt() == null || item.getArtifactType() == null
                        || !List.of("OCR", "EXTRACTION", "CLASSIFICATION", "SUMMARY", "TRENDS").contains(item.getArtifactType())
                        || item.getLanguage() == null || !List.of("en", "hi", "mr").contains(item.getLanguage())
                        || item.getReviewStatus() == null || !List.of("UNREVIEWED", "REVIEWED", "REJECTED").contains(item.getReviewStatus())
                        || item.getModelVersion() == null || item.getModelVersion().isBlank()
                        || item.getModelVersion().length() > 150) throw AiClient.unavailable();
                result.add(item);
            }
        }
        checkRecord(actor, record, requestId);
        result.sort(Comparator.comparing(AiArtifactResponse::getCreatedAt).reversed()
                .thenComparing(AiArtifactResponse::getArtifactId, Comparator.reverseOrder()));
        audit(actor, record.getPatientId(), "AI_ARTIFACT", recordId, "LIST", "ALLOWED", null, requestId);
        return page(result, pageable);
    }

    public AiConversationResponse createConversation(AiConversationRequest request, String requestId) {
        Long actor = actor();
        if (request == null) throw invalid();
        positive(request.getPatientId());
        language(request.getLanguage());
        String title = text(request.getTitle(), 200);
        return transaction.execute(status -> {
            checkPatient(actor, request.getPatientId(), requestId);
            AiConversation saved = conversations.saveAndFlush(new AiConversation(null, request.getPatientId(),
                    actor, title, request.getLanguage(), AiConversationStatus.ACTIVE, now()));
            audit(actor, saved.getPatientId(), "AI_CONVERSATION", saved.getConversationId(), "CREATE", "ALLOWED", null, requestId);
            return conversationResponse(saved);
        });
    }

    public AiMessageResponse sendMessage(Long id, AiMessageRequest request, String requestId) {
        Long actor = actor();
        positive(id);
        if (request == null) throw invalid();
        AiConversation conversation = conversation(actor, id, requestId, true);
        String message = text(request.getMessage(), 10000);
        List<Long> selected = request.getRecordVersionIds();
        if (selected == null || selected.size() > 100 || new HashSet<>(selected).size() != selected.size()) throw invalid();
        List<RecordVersion> sources = new ArrayList<>();
        for (Long version : selected) {
            positive(version);
            sources.add(source(actor, conversation.getPatientId(), version, null, requestId));
        }
        client.ensureConfigured();
        // Read integration is necessary to verify approved knowledge sources and complete history dependencies.
        readAdapter();
        AiSourceManifest manifest = manifests.create(conversation.getPatientId(), sources, requestId,
                "CHAT:" + id + ":" + requestId);
        conversation(actor, id, requestId, true);
        for (Long version : selected) source(actor, conversation.getPatientId(), version, null, requestId);
        var internalRequest = new AiChatRequest(id.toString(), message, manifest, conversation.getLanguage(), requestId);
        AiChatResponse response = textChatAuthorization.duringChat(actor, id, manifest, () -> client.chat(internalRequest));
        conversation(actor, id, requestId, true);
        if (response == null || response.getMessage() == null || response.getMessageId() == null
                || response.getSourceDependencies() == null || response.getSourceDependencies().getRecordVersionIds() == null
                || !new HashSet<>(response.getSourceDependencies().getRecordVersionIds())
                        .equals(new HashSet<>(manifest.getRecordVersionIds()))) throw AiClient.unavailable();
        if (!visible(actor, conversation.getPatientId(), response.getSourceDependencies(), response.getCitations(), requestId)) {
            deny(actor, conversation.getPatientId(), "AI_CONVERSATION", id, "MESSAGE", requestId);
        }
        Long messageId = Long.valueOf(AiClient.id(response.getMessageId()));
        audit(actor, conversation.getPatientId(), "AI_CONVERSATION", id, "MESSAGE", "ALLOWED", null, requestId);
        return new AiMessageResponse(messageId, "ASSISTANT", response.getMessage(), response.getCitations(),
                response.getModelVersion(), response.getLimitations(), null);
    }

    public Page<AiMessageResponse> history(Long id, int page, int size, String requestId) {
        Long actor = actor();
        positive(id);
        AiConversation conversation = conversation(actor, id, requestId, true);
        Pageable pageable = pageable(page, size);
        List<AiStoredMessage> stored = readAdapter().findMessages(id);
        if (stored == null) throw AiClient.unavailable();
        List<AiStoredMessage> visibleMessages = new ArrayList<>();
        for (AiStoredMessage item : stored) {
            if (item == null || !id.equals(item.getConversationId()) || item.getMessage() == null) continue;
            AiMessageResponse message = item.getMessage();
            if (message.getMessageId() != null && message.getCreatedAt() != null && message.getMessage() != null
                    && ("USER".equals(message.getSenderType()) || "ASSISTANT".equals(message.getSenderType()))
                    && visible(actor, conversation.getPatientId(), item.getSourceDependencies(),
                            message.getCitations(), requestId)) visibleMessages.add(item);
        }
        conversation(actor, id, requestId, true);
        // Recheck every candidate at the release boundary: a source could have expired
        // or been revoked while examining later messages.
        List<AiMessageResponse> result = new ArrayList<>();
        for (AiStoredMessage item : visibleMessages) {
            if (visible(actor, conversation.getPatientId(), item.getSourceDependencies(),
                    item.getMessage().getCitations(), requestId)) result.add(item.getMessage());
        }
        conversation(actor, id, requestId, true);
        result.sort(Comparator.comparing(AiMessageResponse::getCreatedAt).thenComparing(AiMessageResponse::getMessageId));
        audit(actor, conversation.getPatientId(), "AI_CONVERSATION", id, "HISTORY", "ALLOWED", null, requestId);
        return page(result, pageable);
    }

    public void archive(Long id, String requestId) {
        Long actor = actor();
        positive(id);
        transaction.executeWithoutResult(status -> {
            AiConversation conversation = conversations.findByIdForUpdate(id)
                    .orElseThrow(() -> missing(actor, null, "AI_CONVERSATION", id, requestId));
            checkConversation(actor, conversation, requestId, false);
            conversation.setStatus(AiConversationStatus.ARCHIVED);
            conversations.save(conversation);
            audit(actor, conversation.getPatientId(), "AI_CONVERSATION", id, "ARCHIVE", "ALLOWED", null, requestId);
        });
    }

    private boolean visible(Long actor, Long patient, AiSourceDependencies dependencies, List<AiCitation> citations,
            String requestId) {
        if (dependencies == null || dependencies.getRecordVersionIds() == null
                || dependencies.getKnowledgeSourceIds() == null || citations == null) return false;
        try {
            for (String version : dependencies.getRecordVersionIds()) {
                if (!validInternalId(version)) return false;
                source(actor, patient, Long.valueOf(version), null, requestId);
            }
            for (String knowledge : dependencies.getKnowledgeSourceIds()) {
                if (!validInternalId(knowledge) || !readAdapter().isKnowledgeSourceApproved(Long.valueOf(knowledge))) return false;
            }
            for (AiCitation citation : citations) {
                if (citation == null || !validInternalId(citation.getChunkId())) return false;
                String version = citation.getRecordVersionId();
                String knowledge = citation.getSourceId();
                if ((version == null) == (knowledge == null)) return false;
                if (version != null && (!dependencies.getRecordVersionIds().contains(version)
                        || citation.getPageNumber() == null || citation.getPageNumber() < 1)) return false;
                if (knowledge != null && !dependencies.getKnowledgeSourceIds().contains(knowledge)) return false;
            }
            return true;
        } catch (RecordException ex) {
            if (ex.getStatus() == HttpStatus.FORBIDDEN || ex.getStatus() == HttpStatus.NOT_FOUND) return false;
            throw ex;
        }
    }

    private boolean validInternalId(String id) {
        try {
            AiClient.id(id);
            return true;
        } catch (RecordException ex) {
            return false;
        }
    }

    private AiJob reconcile(Long id, AiStatusResponse result) {
        if (result == null || !id.toString().equals(result.getJobId()) || result.getStatus() == null)
            throw AiClient.unavailable();
        return update(id, result.getStatus(), result.getStatus() == AiJobStatus.FAILED ? "AI_PROCESSING_FAILED" : null);
    }

    private AiJob update(Long id, AiJobStatus next, String error) {
        return transaction.execute(status -> {
            AiJob job = jobs.findByIdForUpdate(id).orElseThrow(this::missing);
            if (terminal(job.getStatus()) || (job.getStatus() == AiJobStatus.RUNNING && next == AiJobStatus.QUEUED)) return job;
            job.setStatus(next);
            job.setErrorCode(error);
            if (terminal(next)) job.setCompletedAt(now());
            return jobs.saveAndFlush(job);
        });
    }

    private boolean terminal(AiJobStatus status) {
        return status == AiJobStatus.COMPLETED || status == AiJobStatus.FAILED || status == AiJobStatus.CANCELLED;
    }

    private Long authorizeJob(Long actor, AiJob job, String requestId) {
        RecordVersion version = versions.findById(job.getRecordVersionId()).orElseThrow(
                () -> missing(actor, null, "AI_JOB", job.getJobId(), requestId));
        MedicalRecord record = record(actor, version.getRecordId(), requestId);
        if (!actor.equals(job.getRequestedBy())) deny(actor, record.getPatientId(), "AI_JOB", job.getJobId(), "READ", requestId);
        checkRecord(actor, record, requestId);
        return record.getPatientId();
    }

    private RecordVersion source(Long actor, Long patient, Long versionId, Long expectedRecordId, String requestId) {
        RecordVersion version = versions.findById(versionId)
                .orElseThrow(() -> missing(actor, patient, "AI_SOURCE", versionId, requestId));
        MedicalRecord record = record(actor, version.getRecordId(), requestId);
        if (!patient.equals(record.getPatientId()) || (expectedRecordId != null && !expectedRecordId.equals(record.getRecordId())))
            deny(actor, patient, "AI_SOURCE", versionId, "READ", requestId);
        checkRecord(actor, record, requestId);
        return version;
    }

    private MedicalRecord record(Long actor, Long id, String requestId) {
        return records.findById(id).orElseThrow(() -> missing(actor, null, "AI_SOURCE", id, requestId));
    }

    private AiConversation conversation(Long actor, Long id, String requestId, boolean active) {
        AiConversation found = conversations.findById(id)
                .orElseThrow(() -> missing(actor, null, "AI_CONVERSATION", id, requestId));
        checkConversation(actor, found, requestId, active);
        return found;
    }

    private void checkConversation(Long actor, AiConversation found, String requestId, boolean active) {
        if (!actor.equals(found.getCreatedBy()))
            deny(actor, found.getPatientId(), "AI_CONVERSATION", found.getConversationId(), "ACCESS", requestId);
        checkPatient(actor, found.getPatientId(), requestId);
        if (active && found.getStatus() != AiConversationStatus.ACTIVE) {
            audit(actor, found.getPatientId(), "AI_CONVERSATION", found.getConversationId(), "ACCESS",
                    "DENIED", "CONVERSATION_ARCHIVED", requestId);
            throw new RecordException(HttpStatus.CONFLICT, "AI_CONVERSATION_ARCHIVED", "The conversation is archived.");
        }
    }

    private void checkRecord(Long actor, MedicalRecord record, String requestId) {
        checkPatient(actor, record.getPatientId(), requestId);
        if (!integration().mayAccessRecord(actor, record.getPatientId(), record.getRecordId(), RecordPermission.AI_SOURCE))
            deny(actor, record.getPatientId(), "AI_SOURCE", record.getRecordId(), "ACCESS", requestId);
    }

    private void checkPatient(Long actor, Long patient, String requestId) {
        if (!integration().mayAccessPatient(actor, patient, RecordPermission.AI_PATIENT_SCOPE))
            deny(actor, patient, "AI_PATIENT", patient, "ACCESS", requestId);
    }

    private void deny(Long actor, Long patient, String type, Long id, String action, String requestId) {
        audit(actor, patient, type, id, action, "DENIED", "SCOPE_DENIED", requestId);
        throw new RecordException(HttpStatus.FORBIDDEN, "AI_ACCESS_DENIED", "AI access is denied.");
    }

    private void audit(Long actor, Long patient, String type, Long id, String action, String outcome,
            String reason, String requestId) {
        integration().audit(actor, patient, type, id, action, outcome, reason, requestId);
    }

    private RecordIntegration integration() {
        RecordIntegration adapter = authorization.getIfAvailable();
        if (adapter == null) throw AiClient.unavailable();
        return adapter;
    }

    private AiReadIntegration readAdapter() {
        AiReadIntegration adapter = reads.getIfAvailable();
        if (adapter == null) throw AiClient.unavailable();
        return adapter;
    }

    private Long actor() {
        Long actor = integration().currentUserId();
        if (actor == null || actor <= 0)
            throw new RecordException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Authentication is required.");
        return actor;
    }

    private void positive(Long id) {
        if (id == null || id <= 0) throw invalid();
    }

    private void language(String language) {
        if (language == null || !List.of("en", "hi", "mr").contains(language)) throw invalid();
    }

    private String text(String value, int max) {
        if (value == null || value.isBlank() || value.length() > max || value.indexOf('\0') >= 0) throw invalid();
        return value.trim();
    }

    private Pageable pageable(int page, int size) {
        if (page < 0 || size < 1 || size > 100) throw invalid();
        return PageRequest.of(page, size);
    }

    private <T> Page<T> page(List<T> values, Pageable pageable) {
        int start = (int) Math.min(pageable.getOffset(), values.size());
        int end = (int) Math.min((long) start + pageable.getPageSize(), values.size());
        return new PageImpl<>(values.subList(start, end), pageable, values.size());
    }

    private AiJobResponse jobResponse(AiJob job) {
        return new AiJobResponse(job.getJobId(), job.getRecordVersionId(), job.getTaskType(), job.getStatus(),
                job.getErrorCode(), job.getCreatedAt(), job.getCompletedAt());
    }

    private AiConversationResponse conversationResponse(AiConversation conversation) {
        return new AiConversationResponse(conversation.getConversationId(), conversation.getPatientId(),
                conversation.getCreatedBy(), conversation.getTitle(), conversation.getLanguage(),
                conversation.getStatus(), conversation.getCreatedAt());
    }

    private OffsetDateTime now() {
        return OffsetDateTime.now(ZoneOffset.UTC);
    }

    private RecordException invalid() {
        return new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Invalid AI request values.");
    }

    private RecordException missing(Long actor, Long patient, String type, Long id, String requestId) {
        audit(actor, patient, type, id, "ACCESS", "DENIED", "RESOURCE_NOT_FOUND", requestId);
        return missing();
    }

    private RecordException missing() {
        return new RecordException(HttpStatus.NOT_FOUND, "AI_RESOURCE_NOT_FOUND", "The requested AI resource was not found.");
    }
}
