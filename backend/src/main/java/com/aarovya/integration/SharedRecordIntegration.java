package com.aarovya.integration;

import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import com.aarovya.admin.enums.AdminPermission;
import com.aarovya.dao.AuthSessionDao;
import com.aarovya.dao.ConsentDao;
import com.aarovya.dao.AuditLogDao;
import com.aarovya.dto.ConsentRequest;
import com.aarovya.dto.ConsentResponse;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.record.dto.request.RecordShareRequest;
import com.aarovya.record.dto.response.RecordConsentResponse;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.security.CurrentUserService;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.ConsentService;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
@Transactional(readOnly = true)
public class SharedRecordIntegration implements RecordIntegration {
    private final SharedIdentityGateway identity;
    private final CurrentUserService currentUser;
    private final ConsentService consentService;
    private final ConsentDao consents;
    private final MedicalRecordRepository records;
    private final AuthSessionDao sessions;
    private final AuditLogService audit;
    private final AuditLogDao auditLogs;
    private final com.aarovya.doctor.repository.DoctorProfileRepository doctors;
    private final com.aarovya.lab.repository.LaboratoryRepository laboratories;
    private final ObjectMapper mapper;

    public SharedRecordIntegration(SharedIdentityGateway identity, CurrentUserService currentUser,
            ConsentService consentService, ConsentDao consents, MedicalRecordRepository records, AuthSessionDao sessions,
            AuditLogService audit, AuditLogDao auditLogs, com.aarovya.doctor.repository.DoctorProfileRepository doctors,
            com.aarovya.lab.repository.LaboratoryRepository laboratories, ObjectMapper mapper) {
        this.identity = identity;
        this.currentUser = currentUser;
        this.consentService = consentService;
        this.consents = consents;
        this.records = records;
        this.sessions = sessions;
        this.audit = audit;
        this.auditLogs = auditLogs;
        this.doctors = doctors;
        this.laboratories = laboratories;
        this.mapper = mapper;
    }

    @Override
    public Long currentUserId() {
        return currentUser.isAuthenticated() ? currentUser.getCurrentUserId() : null;
    }

    private boolean ownerOrGuardian(Long actorId, Long patientId) {
        return identity.isPatientOwner(actorId, patientId) || identity.isVerifiedGuardian(actorId, patientId);
    }

    private boolean hasRecordScope(Long actorId, Long patientId) {
        return consents.findByPatientProfile_PatientProfileId(patientId).stream()
                .filter(consent -> consent.getRecipient().getUserId().equals(actorId))
                .anyMatch(consent -> consentService.hasConsentPermission(patientId, consent.getRecordId(), actorId, "VIEW_RECORD"));
    }

    @Override
    public boolean mayAccessPatient(Long actorId, Long patientId, RecordPermission permission) {
        if (actorId == null || permission == null || !identity.patientExists(patientId) || !identity.isUserActive(actorId)) {
            return false;
        }
        boolean owner = identity.isPatientOwner(actorId, patientId);
        boolean guardian = identity.isVerifiedGuardian(actorId, patientId);
        return switch (permission) {
            case EMERGENCY_QR_CREATE, EMERGENCY_QR_REVOKE -> owner;
            case EMERGENCY_PROFILE_READ, EMERGENCY_PROFILE_WRITE, EMERGENCY_ACCESS_HISTORY -> owner || guardian;
            case EMERGENCY_ACCESS_AUTHORIZE, EMERGENCY_ACCESS_REVIEW -> identity.hasRole(actorId, "ADMIN") && hasCurrentMfa(actorId);
            case UPLOAD -> owner || guardian || identity.hasDoctorAccess(actorId, patientId, PatientAccessPermission.CONSULTATION_PARTICIPATE);
            case LIST, TIMELINE_READ, AI_PATIENT_SCOPE -> owner || guardian || (identity.isVerifiedDoctor(actorId) && hasRecordScope(actorId, patientId));
            default -> false;
        };
    }

    @Override
    public boolean mayAccessRecord(Long actorId, Long patientId, Long recordId, RecordPermission permission) {
        if (actorId == null || recordId == null || permission == null || !identity.patientExists(patientId)
                || !identity.isUserActive(actorId) || records.findById(recordId)
                        .filter(record -> patientId.equals(record.getPatientId())).isEmpty()) {
            return false;
        }
        boolean owner = ownerOrGuardian(actorId, patientId);
        boolean professional = identity.isVerifiedDoctor(actorId);
        boolean view = professional && consentService.hasConsentPermission(patientId, recordId, actorId, "VIEW_RECORD");
        return switch (permission) {
            case READ, LIST_VERSIONS -> owner || view;
            case DOWNLOAD -> owner || (professional && consentService.hasConsentPermission(patientId, recordId, actorId, "DOWNLOAD_RECORD"));
            case WRITE_VERSION, SHARE -> owner;
            case REVIEW_AUTHENTICITY -> view;
            // AI processing requires dedicated authorization from the AI consent contract.
            case AI_SOURCE -> false;
            default -> false;
        };
    }

    @Override
    public boolean mayAccessClinicalTimelineEvent(Long actorId, Long patientId, Long timelineId, Long recordId, String eventType) {
        return ownerOrGuardian(actorId, patientId);
    }

    @Override
    public boolean isActiveVerifiedDoctor(Long userId) {
        return identity.isVerifiedDoctor(userId);
    }

    @Override
    public boolean hasCurrentMfa(Long actorId) {
        if (actorId == null || !actorId.equals(currentUserId())
                || !(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes)) {
            return false;
        }
        Object sessionId = attributes.getRequest().getAttribute("aarovyaAuthenticatedSessionId");
        if (!(sessionId instanceof Long id)) return false;
        return sessions.findById(id).filter(session -> session.getUser().getUserId().equals(actorId))
                .filter(session -> session.getRevokedAt() == null && session.getExpiresAt().isAfter(OffsetDateTime.now()))
                .map(session -> session.getMfaVerifiedAt() != null).orElse(false);
    }

    @Override
    public boolean maySubmitVerification(Long actorId, Long doctorId, Long labId) {
        if (doctorId != null && labId == null) {
            return identity.hasRole(actorId, "DOCTOR") && doctors.findById(doctorId)
                    .map(doctor -> actorId.equals(doctor.getUserId())).orElse(false);
        }
        if (labId != null && doctorId == null) {
            return identity.hasRole(actorId, "LABORATORY") && laboratories.findById(labId)
                    .map(lab -> actorId.equals(lab.getOwnerId())).orElse(false);
        }
        return false;
    }

    @Override
    public boolean mayAdminister(Long actorId, AdminPermission permission, Long resourceId) {
        return permission != null && identity.hasRole(actorId, "ADMIN") && hasCurrentMfa(actorId);
    }

    @Override
    public Page<AuditLogResponse> findEmergencyAccessHistory(Long actorId, Long patientId, Pageable pageable) {
        if (!ownerOrGuardian(actorId, patientId)) throw new RecordException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Access denied");
        return auditLogs.findEmergencyEvents(patientId, pageable).map(SharedAdministrationIntegration::toAuditResponse);
    }

    @Override
    @Transactional
    public RecordConsentResponse grantConsent(Long actorId, Long patientId, Long recordId, RecordShareRequest request) {
        if (request.getPermissions() == null || !request.getPermissions().isContainerNode()) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_PERMISSIONS", "Permissions must be an array or object");
        }
        Set<String> permissions = new HashSet<>();
        if (request.getPermissions().isArray()) {
            request.getPermissions().forEach(permission -> {
                if (!permission.isTextual()) throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_PERMISSIONS", "Invalid permission");
                permissions.add(permission.asText());
            });
        } else {
            request.getPermissions().fields().forEachRemaining(entry -> {
                String permission = switch (entry.getKey()) {
                    case "read" -> "VIEW_RECORD";
                    case "download" -> "DOWNLOAD_RECORD";
                    default -> throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_PERMISSIONS", "Unsupported record permission");
                };
                if (!entry.getValue().isBoolean()) throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_PERMISSIONS", "Permissions must be boolean");
                if (entry.getValue().asBoolean()) permissions.add(permission);
            });
        }
        if (permissions.isEmpty()) throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_PERMISSIONS", "At least one permission is required");
        ConsentRequest consent = new ConsentRequest();
        consent.setRecordId(recordId);
        consent.setRecipientId(request.getRecipientId());
        consent.setPurpose(request.getPurpose());
        consent.setPermissions(permissions);
        consent.setExpiresAt(request.getExpiresAt());
        ConsentResponse saved = consentService.createConsent(patientId, actorId, consent);
        com.fasterxml.jackson.databind.JsonNode responsePermissions = request.getPermissions().isObject()
                ? mapper.createObjectNode().put("read", saved.getPermissions().contains("VIEW_RECORD"))
                        .put("download", saved.getPermissions().contains("DOWNLOAD_RECORD"))
                : mapper.valueToTree(saved.getPermissions());
        return new RecordConsentResponse(saved.getConsentId(), saved.getPatientProfileId(), saved.getRecordId(), saved.getRecipientId(),
                saved.getGrantedBy(), saved.getPurpose(), responsePermissions, saved.getStatus(), saved.getGrantedAt(),
                saved.getExpiresAt(), saved.getRevokedAt());
    }

    @Override
    @Transactional
    public void audit(Long actorId, Long patientId, String resourceType, Long resourceId, String action,
            String outcome, String reason, String requestId) {
        if ("ALLOWED".equals(outcome) || "SUCCESS".equals(outcome)) {
            audit.logSuccess(actorId, patientId, resourceType, resourceId, action, null);
        } else {
            audit.logDenied(actorId, patientId, resourceType, resourceId, action, null);
        }
    }
}
