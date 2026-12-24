package com.aarovya.timeline.service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.common.web.AuthorizedPages;
import com.aarovya.record.entity.MedicalRecord;
import com.aarovya.record.entity.RecordVersion;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.integration.RecordTimeline;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.timeline.dto.response.TimelineResponse;
import com.aarovya.timeline.entity.MedicalTimeline;
import com.aarovya.timeline.enums.TimelineEventType;
import com.aarovya.timeline.repository.MedicalTimelineRepository;

@Service
@Transactional
public class MedicalTimelineService implements RecordTimeline {

    private final MedicalTimelineRepository timeline;
    private final MedicalRecordRepository records;
    private final RecordVersionRepository versions;
    private final Optional<RecordIntegration> integration;

    public MedicalTimelineService(MedicalTimelineRepository timeline, MedicalRecordRepository records,
            RecordVersionRepository versions, Optional<RecordIntegration> integration) {
        this.timeline = timeline;
        this.records = records;
        this.versions = versions;
        this.integration = integration;
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public void recordEvent(Long patientId, Long recordId, Long recordVersionId, String eventType, String title,
            OffsetDateTime eventDate) {
        if (!isRecordEvent(eventType)) {
            throw invalid("Unsupported record timeline event type.");
        }
        validateId(recordId);
        validateId(recordVersionId);
        requireRecordPatient(patientId, recordId);
        RecordVersion version = versions.findById(recordVersionId)
                .orElseThrow(() -> invalid("Record version does not exist."));
        if (!recordId.equals(version.getRecordId())) {
            throw invalid("Record version does not belong to the medical record.");
        }

        saveEvent(patientId, recordId, eventType, title, null, eventDate);
    }

    // Called by an authorized clinical service after its business operation; joins its transaction.
    @Transactional(propagation = Propagation.MANDATORY)
    public TimelineResponse createClinicalEvent(Long patientId, Long recordId, String eventType, String title,
            String description, OffsetDateTime eventDate) {
        if (isRecordEvent(eventType)) {
            throw invalid("Use recordEvent for medical record events.");
        }
        validateId(patientId);
        if (recordId != null) {
            validateId(recordId);
            requireRecordPatient(patientId, recordId);
        }
        return toResponse(saveEvent(patientId, recordId, eventType, title, description, eventDate));
    }

    public Page<TimelineResponse> getTimeline(Long patientId, LocalDate from, LocalDate to, int page, int size,
            String requestId) {
        validateId(patientId);
        if (page < 0 || size < 1 || size > 100) {
            throw invalid("Page must be non-negative and size must be between 1 and 100.");
        }
        if (from != null && to != null && from.isAfter(to)) {
            throw invalid("From date must be on or before the to date.");
        }
        if (LocalDate.MAX.equals(to)) {
            throw invalid("To date is outside the supported range.");
        }

        RecordIntegration shared = integration.orElseThrow(() -> new RecordException(HttpStatus.SERVICE_UNAVAILABLE,
                "DEPENDENCY_UNAVAILABLE", "Shared timeline authorization and audit services are unavailable."));
        Long actor = shared.currentUserId();
        if (actor == null || actor <= 0) {
            throw new RecordException(HttpStatus.UNAUTHORIZED, "AUTHENTICATION_REQUIRED", "Authentication required.");
        }
        if (!shared.mayAccessPatient(actor, patientId, RecordPermission.TIMELINE_READ)) {
            shared.audit(actor, patientId, "MEDICAL_TIMELINE", null, "TIMELINE_READ", "DENIED", "Access denied", requestId);
            throw new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied.");
        }

        OffsetDateTime start = from == null ? null : from.atStartOfDay().atOffset(ZoneOffset.UTC);
        OffsetDateTime until = to == null ? null : to.plusDays(1).atStartOfDay().atOffset(ZoneOffset.UTC);
        PageRequest pageable = PageRequest.of(page, size);
        Page<TimelineResponse> result = AuthorizedPages.read(pageable,
                batch -> findEvents(patientId, start, until, batch),
                event -> canViewEvent(shared, actor, event), this::toResponse);
        shared.audit(actor, patientId, "MEDICAL_TIMELINE", null, "TIMELINE_READ", "ALLOWED", null, requestId);
        return result;
    }

    private Slice<MedicalTimeline> findEvents(Long patientId, OffsetDateTime start, OffsetDateTime until, Pageable batch) {
        if (start != null && until != null) {
            return timeline.findByPatientIdAndEventDateGreaterThanEqualAndEventDateLessThanOrderByEventDateDescTimelineIdDesc(
                    patientId, start, until, batch);
        }
        if (start != null)
            return timeline.findByPatientIdAndEventDateGreaterThanEqualOrderByEventDateDescTimelineIdDesc(patientId, start, batch);
        if (until != null)
            return timeline.findByPatientIdAndEventDateLessThanOrderByEventDateDescTimelineIdDesc(patientId, until, batch);
        return timeline.findByPatientIdOrderByEventDateDescTimelineIdDesc(patientId, batch);
    }

    private boolean canViewEvent(RecordIntegration shared, Long actor, MedicalTimeline event) {
        if (event.getRecordId() != null && !shared.mayAccessRecord(actor, event.getPatientId(), event.getRecordId(),
                RecordPermission.READ)) {
            return false;
        }
        if (isRecordEvent(event.getEventType())) {
            return event.getRecordId() != null;
        }
        return shared.mayAccessClinicalTimelineEvent(actor, event.getPatientId(), event.getTimelineId(),
                event.getRecordId(), event.getEventType());
    }

    private boolean isRecordEvent(String eventType) {
        return TimelineEventType.RECORD_UPLOADED.name().equals(eventType)
                || TimelineEventType.RECORD_VERSION_UPLOADED.name().equals(eventType);
    }

    private void requireRecordPatient(Long patientId, Long recordId) {
        validateId(patientId);
        MedicalRecord record = records.findById(recordId).orElseThrow(() -> invalid("Medical record does not exist."));
        if (!patientId.equals(record.getPatientId())) {
            throw invalid("Medical record does not belong to the timeline patient.");
        }
    }

    private MedicalTimeline saveEvent(Long patientId, Long recordId, String eventType, String title,
            String description, OffsetDateTime eventDate) {
        if (eventType == null || eventType.isBlank() || eventType.length() > 50 || eventType.indexOf('\0') >= 0) {
            throw invalid("A timeline event type of at most 50 characters is required.");
        }
        if (title == null || title.isBlank() || title.length() > 200 || title.indexOf('\0') >= 0 || eventDate == null
                || (description != null && (description.length() > 10000 || description.indexOf('\0') >= 0))) {
            throw invalid("A timeline title of at most 200 characters and an event date are required.");
        }
        OffsetDateTime now = OffsetDateTime.now();
        MedicalTimeline event = new MedicalTimeline(patientId, recordId, eventType, title, description, eventDate, now, now);
        return timeline.saveAndFlush(event);
    }

    private void validateId(Long id) {
        if (id == null || id <= 0) {
            throw invalid("A positive ID is required.");
        }
    }

    private RecordException invalid(String message) {
        return new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", message);
    }

    private TimelineResponse toResponse(MedicalTimeline event) {
        return new TimelineResponse(event.getTimelineId(), event.getPatientId(), event.getRecordId(), event.getEventType(),
                event.getTitle(), event.getDescription(), event.getEventDate(), event.getCreatedAt(), event.getUpdatedAt());
    }
}
