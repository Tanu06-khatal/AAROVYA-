package com.aarovya.record.service;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.aarovya.common.web.AuthorizedPages;
import com.aarovya.record.dto.request.AuthenticityReviewRequest;
import com.aarovya.record.dto.request.RecordShareRequest;
import com.aarovya.record.dto.request.RecordUploadRequest;
import com.aarovya.record.dto.response.RecordConsentResponse;
import com.aarovya.record.dto.response.RecordDownload;
import com.aarovya.record.dto.response.RecordResponse;
import com.aarovya.record.dto.response.RecordVersionResponse;
import com.aarovya.record.entity.MedicalRecord;
import com.aarovya.record.entity.RecordVersion;
import com.aarovya.record.enums.AuthenticityStatus;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.enums.RecordStatus;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.integration.RecordMalwareScanner;
import com.aarovya.record.integration.RecordTimeline;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.record.storage.PrivateFileStorage;
import com.aarovya.record.storage.StoredFile;
import com.aarovya.timeline.enums.TimelineEventType;

@Service
@Transactional
public class MedicalRecordService {

    private final MedicalRecordRepository records;
    private final RecordVersionRepository versions;
    private final PrivateFileStorage storage;
    private final Optional<RecordIntegration> integration;
    private final Optional<RecordTimeline> timeline;
    private final Optional<RecordMalwareScanner> scanner;

    public MedicalRecordService(MedicalRecordRepository records, RecordVersionRepository versions,
            PrivateFileStorage storage, Optional<RecordIntegration> integration, Optional<RecordTimeline> timeline,
            Optional<RecordMalwareScanner> scanner) {
        this.records = records;
        this.versions = versions;
        this.storage = storage;
        this.integration = integration;
        this.timeline = timeline;
        this.scanner = scanner;
    }

    public RecordResponse uploadRecord(Long patientId, RecordUploadRequest request, MultipartFile file,
            String requestId) {
        validateId(patientId);
        Long actor = currentActor();
        requirePatientAccess(actor, patientId, RecordPermission.UPLOAD, requestId);
        if (request == null || !validText(request.getTitle(), 200) || !validText(request.getRecordType(), 50)
                || !validText(request.getSource(), 30) || request.getRecordDate() == null
                || (request.getDescription() != null && (request.getDescription().indexOf('\0') >= 0
                        || request.getDescription().length() > 10000)))
            throw invalid("Invalid record metadata.");
        RecordTimeline timelineService = requireTimeline();
        StoredFile stored;
        try {
            stored = stageAndScan(file);
        } catch (RecordException ex) {
            audit(actor, patientId, null, RecordPermission.UPLOAD, "DENIED", ex.getCode(), requestId);
            throw ex;
        }

        OffsetDateTime now = OffsetDateTime.now();
        MedicalRecord record = new MedicalRecord(patientId, actor, request.getTitle(), request.getRecordType(),
                request.getDescription(), request.getRecordDate(), request.getSource(), RecordStatus.ACTIVE, now, now);
        record = records.saveAndFlush(record);
        RecordVersion version = saveVersion(record.getRecordId(), 1, actor, stored, now);
        timelineService.recordEvent(patientId, record.getRecordId(), version.getRecordVersionId(), TimelineEventType.RECORD_UPLOADED.name(),
                record.getTitle(), request.getRecordDate().atStartOfDay().atOffset(ZoneOffset.UTC));
        audit(actor, patientId, record.getRecordId(), RecordPermission.UPLOAD, "ALLOWED", null, requestId);
        return toResponse(record);
    }

    public Page<RecordResponse> listRecords(Long patientId, String recordType, int page, int size, String requestId) {
        validateId(patientId);
        PageRequest pageable = pageRequest(page, size);
        Long actor = currentActor();
        requirePatientAccess(actor, patientId, RecordPermission.LIST, requestId);
        if (recordType != null && (recordType.isBlank() || recordType.length() > 50)) {
            throw invalid("Invalid record type filter.");
        }

        Page<RecordResponse> result = AuthorizedPages.read(pageable,
                batch -> recordType == null ? records.findByPatientIdOrderByRecordDateDescRecordIdDesc(patientId, batch)
                        : records.findByPatientIdAndRecordTypeOrderByRecordDateDescRecordIdDesc(patientId, recordType, batch),
                record -> shared().mayAccessRecord(actor, patientId, record.getRecordId(), RecordPermission.READ),
                this::toResponse);
        audit(actor, patientId, null, RecordPermission.LIST, "ALLOWED", null, requestId);
        return result;
    }

    public RecordResponse getRecord(Long recordId, String requestId) {
        Long actor = currentActor();
        MedicalRecord record = requireRecord(recordId, actor, RecordPermission.READ, requestId, false);
        audit(actor, record.getPatientId(), recordId, RecordPermission.READ, "ALLOWED", null, requestId);
        return toResponse(record);
    }

    public Page<RecordVersionResponse> listVersions(Long recordId, int page, int size, String requestId) {
        PageRequest pageable = pageRequest(page, size);
        Long actor = currentActor();
        MedicalRecord record = requireRecord(recordId, actor, RecordPermission.LIST_VERSIONS, requestId, false);
        Page<RecordVersionResponse> result = versions.findByRecordIdOrderByVersionNumberDesc(recordId, pageable)
                .map(this::toResponse);
        audit(actor, record.getPatientId(), recordId, RecordPermission.LIST_VERSIONS, "ALLOWED", null, requestId);
        return result;
    }

    public RecordVersionResponse uploadVersion(Long recordId, MultipartFile file, String requestId) {
        Long actor = currentActor();
        // Lock the parent while allocating the next version number.
        MedicalRecord record = requireRecord(recordId, actor, RecordPermission.WRITE_VERSION, requestId, true);
        if (record.getStatus() != RecordStatus.ACTIVE) {
            audit(actor, record.getPatientId(), recordId, RecordPermission.WRITE_VERSION, "DENIED", "Archived record", requestId);
            throw new RecordException(HttpStatus.CONFLICT, "RECORD_ARCHIVED", "Archived records cannot be updated.");
        }
        RecordTimeline timelineService = requireTimeline();
        StoredFile stored;
        try {
            stored = stageAndScan(file);
        } catch (RecordException ex) {
            audit(actor, record.getPatientId(), recordId, RecordPermission.WRITE_VERSION, "DENIED", ex.getCode(), requestId);
            throw ex;
        }

        int nextNumber = versions.findHighestVersionNumber(recordId) + 1;
        OffsetDateTime now = OffsetDateTime.now();
        RecordVersion version = saveVersion(recordId, nextNumber, actor, stored, now);
        record.setUpdatedAt(now);
        records.saveAndFlush(record);
        timelineService.recordEvent(record.getPatientId(), recordId, version.getRecordVersionId(),
                TimelineEventType.RECORD_VERSION_UPLOADED.name(), record.getTitle(), now);
        audit(actor, record.getPatientId(), recordId, RecordPermission.WRITE_VERSION, "ALLOWED", null, requestId);
        return toResponse(version);
    }

    public RecordDownload downloadVersion(Long versionId, String requestId) {
        validateId(versionId);
        Long actor = currentActor();
        RecordVersion version = versions.findById(versionId).orElseThrow(() -> {
            auditVersion(actor, null, versionId, RecordPermission.DOWNLOAD, "DENIED", "Missing resource", requestId);
            return notFound();
        });
        MedicalRecord record = requireRecord(version.getRecordId(), actor, RecordPermission.DOWNLOAD, requestId, false);
        RecordDownload download = new RecordDownload(toResponse(version), storage.readVerified(version.getStorageKey(), version.getFileSize(), version.getChecksum()));
        auditVersion(actor, record.getPatientId(), versionId, RecordPermission.DOWNLOAD, "ALLOWED", null, requestId);
        return download;
    }

    public RecordConsentResponse shareRecord(Long recordId, RecordShareRequest request, String requestId) {
        Long actor = currentActor();
        MedicalRecord record = requireRecord(recordId, actor, RecordPermission.SHARE, requestId, false);
        if (request == null || request.getRecipientId() == null || request.getRecipientId() <= 0
                || !validText(request.getPurpose(), 300) || request.getExpiresAt() == null || !request.getExpiresAt().isAfter(OffsetDateTime.now())
                || request.getPermissions() == null || request.getPermissions().isNull()
                || !request.getPermissions().isContainerNode() || request.getPermissions().isEmpty()) {
            throw invalid("Consent requires permissions and a future expiry.");
        }
        RecordConsentResponse consent = shared().grantConsent(actor, record.getPatientId(), recordId, request);
        if (consent == null || consent.getConsentId() == null || consent.getConsentId() <= 0
                || !record.getPatientId().equals(consent.getPatientId()) || !recordId.equals(consent.getRecordId())
                || !request.getRecipientId().equals(consent.getRecipientId()) || !actor.equals(consent.getGrantedBy())
                || !"ACTIVE".equals(consent.getStatus()) || consent.getRevokedAt() != null
                || consent.getExpiresAt() == null || !consent.getExpiresAt().isAfter(OffsetDateTime.now())
                || consent.getExpiresAt().isAfter(request.getExpiresAt().plusNanos(1000))
                || consent.getPermissions() == null || !consent.getPermissions().isContainerNode()
                || consent.getPermissions().isEmpty()) {
            throw unavailable("Consent service");
        }
        audit(actor, record.getPatientId(), recordId, RecordPermission.SHARE, "ALLOWED", null, requestId);
        return consent;
    }

    public RecordVersionResponse reviewAuthenticity(Long recordId, AuthenticityReviewRequest request,
            String requestId) {
        Long actor = currentActor();
        MedicalRecord record = requireRecord(recordId, actor, RecordPermission.REVIEW_AUTHENTICITY, requestId, true);
        if (request == null || (request.getDecision() != AuthenticityStatus.VERIFIED
                && request.getDecision() != AuthenticityStatus.REJECTED) || !validText(request.getReason(), 10000)) {
            throw invalid("The authenticity decision must be VERIFIED or REJECTED.");
        }
        validateId(request.getRecordVersionId());
        RecordVersion version = versions.findById(request.getRecordVersionId()).orElseThrow(() -> {
            auditVersion(actor, record.getPatientId(), request.getRecordVersionId(), RecordPermission.REVIEW_AUTHENTICITY,
                    "DENIED", "Missing resource", requestId);
            return notFound();
        });
        if (!recordId.equals(version.getRecordId())) {
            audit(actor, record.getPatientId(), recordId, RecordPermission.REVIEW_AUTHENTICITY, "DENIED",
                    "Version does not belong to record", requestId);
            throw notFound();
        }
        version.setAuthenticityStatus(request.getDecision());
        version = versions.saveAndFlush(version);
        auditVersion(actor, record.getPatientId(), version.getRecordVersionId(), RecordPermission.REVIEW_AUTHENTICITY,
                "ALLOWED", request.getDecision().name() + ": " + request.getReason(), requestId);
        return toResponse(version);
    }

    private StoredFile stageAndScan(MultipartFile file) {
        RecordMalwareScanner scanService = scanner.orElseThrow(() -> unavailable("Malware scanner"));
        return storage.storeAndScan(file, scanService);
    }

    private RecordVersion saveVersion(Long recordId, int number, Long actor, StoredFile file, OffsetDateTime now) {
        RecordVersion version = new RecordVersion(recordId, number, file.getFileName(), file.getStorageKey(),
                file.getFileType(), file.getFileSize(), file.getChecksum(), AuthenticityStatus.UNVERIFIED, actor, now);
        return versions.saveAndFlush(version);
    }

    private MedicalRecord requireRecord(Long recordId, Long actor, RecordPermission permission, String requestId,
            boolean lock) {
        validateId(recordId);
        Optional<MedicalRecord> found = lock ? records.findByIdForUpdate(recordId) : records.findById(recordId);
        if (found.isEmpty()) {
            audit(actor, null, recordId, permission, "DENIED", "Missing resource", requestId);
            throw notFound();
        }
        MedicalRecord record = found.get();
        if (!shared().mayAccessRecord(actor, record.getPatientId(), recordId, permission)) {
            audit(actor, record.getPatientId(), recordId, permission, "DENIED", "Access denied", requestId);
            throw notFound();
        }
        return record;
    }

    private void requirePatientAccess(Long actor, Long patientId, RecordPermission permission, String requestId) {
        if (!shared().mayAccessPatient(actor, patientId, permission)) {
            audit(actor, patientId, null, permission, "DENIED", "Access denied", requestId);
            throw new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied.");
        }
    }

    private Long currentActor() {
        Long actor = shared().currentUserId();
        if (actor == null || actor <= 0) {
            throw new RecordException(HttpStatus.UNAUTHORIZED, "AUTHENTICATION_REQUIRED", "Authentication required.");
        }
        return actor;
    }

    private RecordIntegration shared() {
        return integration.orElseThrow(() -> unavailable("Shared record authorization and audit services"));
    }

    private RecordTimeline requireTimeline() {
        return timeline.orElseThrow(() -> unavailable("Medical timeline service"));
    }

    private void audit(Long actor, Long patientId, Long resourceId, RecordPermission permission, String outcome,
            String reason, String requestId) {
        shared().audit(actor, patientId, "MEDICAL_RECORD", resourceId, "RECORD_" + permission.name(), outcome, reason,
                requestId);
    }

    private void auditVersion(Long actor, Long patientId, Long versionId, RecordPermission permission, String outcome,
            String reason, String requestId) {
        shared().audit(actor, patientId, "RECORD_VERSION", versionId, "RECORD_" + permission.name(), outcome, reason,
                requestId);
    }

    private PageRequest pageRequest(int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw invalid("Page must be non-negative and size must be between 1 and 100.");
        }
        return PageRequest.of(page, size);
    }

    private void validateId(Long id) {
        if (id == null || id <= 0) {
            throw invalid("A positive ID is required.");
        }
    }

    private boolean validText(String text, int limit) {
        return text != null && !text.isBlank() && text.length() <= limit && text.indexOf('\0') < 0;
    }

    private RecordException invalid(String message) {
        return new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", message);
    }

    private RecordException notFound() {
        return new RecordException(HttpStatus.NOT_FOUND, "RECORD_NOT_FOUND", "Record or version not found.");
    }

    private RecordException unavailable(String dependency) {
        return new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "DEPENDENCY_UNAVAILABLE", dependency + " is unavailable.");
    }

    private RecordResponse toResponse(MedicalRecord record) {
        return new RecordResponse(record.getRecordId(), record.getPatientId(), record.getUploadedBy(), record.getTitle(),
                record.getRecordType(), record.getDescription(), record.getRecordDate(), record.getSource(),
                record.getStatus(), record.getCreatedAt(), record.getUpdatedAt());
    }

    private RecordVersionResponse toResponse(RecordVersion version) {
        return new RecordVersionResponse(version.getRecordVersionId(), version.getRecordId(), version.getVersionNumber(),
                version.getFileName(), version.getFileType(), version.getFileSize(), version.getChecksum(),
                version.getAuthenticityStatus(), version.getCreatedBy(), version.getCreatedAt());
    }
}
