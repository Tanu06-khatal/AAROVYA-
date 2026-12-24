package com.aarovya.admin.service;

import java.time.OffsetDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.aarovya.common.web.AuthorizedPages;
import com.aarovya.admin.dto.request.VerificationDecisionRequest;
import com.aarovya.admin.dto.request.VerificationRequest;
import com.aarovya.admin.dto.response.VerificationResponse;
import com.aarovya.admin.entity.Verification;
import com.aarovya.admin.enums.AdminPermission;
import com.aarovya.admin.enums.VerificationStatus;
import com.aarovya.admin.integration.ProfessionalVerificationIntegration;
import com.aarovya.admin.repository.VerificationRepository;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordMalwareScanner;
import com.aarovya.record.storage.PrivateFileStorage;
import com.aarovya.record.storage.StoredFile;

@Service
@Transactional
public class VerificationService {

    private static final String RESOURCE = "VERIFICATION";

    private final VerificationRepository verifications;
    private final AdminAuthorization authorization;
    private final Optional<ProfessionalVerificationIntegration> professionals;
    private final PrivateFileStorage storage;
    private final Optional<RecordMalwareScanner> scanner;

    public VerificationService(VerificationRepository verifications, AdminAuthorization authorization,
            Optional<ProfessionalVerificationIntegration> professionals, PrivateFileStorage storage,
            Optional<RecordMalwareScanner> scanner) {
        this.verifications = verifications;
        this.authorization = authorization;
        this.professionals = professionals;
        this.storage = storage;
        this.scanner = scanner;
    }

    public VerificationResponse submit(VerificationRequest request, MultipartFile evidence, String requestId) {
        if (request == null || (request.getDoctorId() == null) == (request.getLabId() == null)) {
            throw AdminInputs.invalid("Exactly one doctorId or labId is required.");
        }
        Long doctorId = request.getDoctorId();
        Long labId = request.getLabId();
        AdminInputs.validateId(doctorId != null ? doctorId : labId);
        Long actor = authorization.currentActor();
        if (!authorization.maySubmitVerification(actor, doctorId, labId)) {
            throw denied(actor, null, "VERIFICATION_SUBMIT", "Professional account is not eligible to apply.", requestId);
        }

        ProfessionalVerificationIntegration professional = professional();
        Long owner = professional.lockOwnerId(doctorId, labId);
        if (owner == null || !owner.equals(actor)) {
            throw denied(actor, null, "VERIFICATION_SUBMIT", "Only the professional account owner may apply.", requestId);
        }
        if (!professional.isEligibleToApply(doctorId, labId)) {
            throw denied(actor, null, "VERIFICATION_SUBMIT", "Professional profile is not eligible to apply.", requestId);
        }

        // Only one unresolved application per professional. The target lock serializes submissions.
        boolean pending = doctorId != null
                ? verifications.existsByDoctorIdAndStatus(doctorId, VerificationStatus.PENDING)
                : verifications.existsByLabIdAndStatus(labId, VerificationStatus.PENDING);
        if (pending) {
            authorization.audit(actor, RESOURCE, null, "VERIFICATION_SUBMIT", "DENIED", "Pending application exists", requestId);
            throw new RecordException(HttpStatus.CONFLICT, "VERIFICATION_PENDING", "A verification application is already pending.");
        }

        RecordMalwareScanner scanService = scanner.orElseThrow(() -> AdminInputs.unavailable("Malware scanner is unavailable."));
        StoredFile stored;
        try {
            stored = storage.storeAndScan(evidence, scanService);
        } catch (RecordException ex) {
            authorization.audit(actor, RESOURCE, null, "VERIFICATION_SUBMIT", "DENIED", ex.getCode(), requestId);
            throw ex;
        }
        Verification verification = new Verification(doctorId, labId, stored.getStorageKey(), VerificationStatus.PENDING,
                OffsetDateTime.now());
        verification = verifications.saveAndFlush(verification);
        professional.updateVerificationStatus(doctorId, labId, VerificationStatus.PENDING);
        authorization.audit(actor, RESOURCE, verification.getVerificationId(), "VERIFICATION_SUBMIT", "ALLOWED", null, requestId);
        return toResponse(verification);
    }

    public Page<VerificationResponse> list(VerificationStatus status, int page, int size, String requestId) {
        PageRequest pageable = AdminInputs.pageRequest(page, size);
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.VERIFICATION_LIST, RESOURCE, null, requestId);
        Page<VerificationResponse> result = AuthorizedPages.read(pageable,
                batch -> status == null ? verifications.findAllByOrderByCreatedAtDescVerificationIdDesc(batch)
                        : verifications.findByStatusOrderByCreatedAtDescVerificationIdDesc(status, batch),
                row -> authorization.mayAdminister(actor, AdminPermission.VERIFICATION_LIST, row.getVerificationId()), this::toResponse);
        authorization.audit(actor, RESOURCE, null, "VERIFICATION_LIST", "ALLOWED", null, requestId);
        return result;
    }

    public VerificationResponse decide(Long id, VerificationDecisionRequest request, String requestId) {
        AdminInputs.validateId(id);
        if (request == null || (request.getDecision() != VerificationStatus.APPROVED
                && request.getDecision() != VerificationStatus.REJECTED) || !AdminInputs.validText(request.getReason())) {
            throw AdminInputs.invalid("An APPROVED or REJECTED decision and a reason are required.");
        }
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.VERIFICATION_DECIDE, RESOURCE, null, requestId);
        Verification verification = verifications.findByIdForUpdate(id).orElseThrow(() -> {
            authorization.audit(actor, RESOURCE, id, "VERIFICATION_DECIDE", "DENIED", "Missing resource", requestId);
            return new RecordException(HttpStatus.NOT_FOUND, "VERIFICATION_NOT_FOUND", "Verification application not found.");
        });
        authorization.requireAdmin(actor, AdminPermission.VERIFICATION_DECIDE, RESOURCE, id, requestId);
        if (verification.getStatus() != VerificationStatus.PENDING) {
            authorization.audit(actor, RESOURCE, id, "VERIFICATION_DECIDE", "DENIED", "Application already decided", requestId);
            throw new RecordException(HttpStatus.CONFLICT, "VERIFICATION_DECIDED", "The verification has already been decided.");
        }

        ProfessionalVerificationIntegration professional = professional();
        Long owner = professional.lockOwnerId(verification.getDoctorId(), verification.getLabId());
        if (owner == null || owner.equals(actor)) {
            throw denied(actor, id, "VERIFICATION_DECIDE", "An independent administrator must review the application.", requestId);
        }

        verification.setStatus(request.getDecision());
        verification.setReviewedBy(actor);
        verification.setReviewedAt(OffsetDateTime.now());
        verification.setRemarks(request.getReason().strip());
        verifications.saveAndFlush(verification);

        // Member 2 must join this transaction. A failed profile update rolls back the verification as well.
        professional.updateVerificationStatus(verification.getDoctorId(), verification.getLabId(), request.getDecision());
        authorization.audit(actor, RESOURCE, id, "VERIFICATION_DECIDE", "ALLOWED",
                request.getDecision().name() + ": " + request.getReason().strip(), requestId);
        return toResponse(verification);
    }

    private ProfessionalVerificationIntegration professional() {
        return professionals.orElseThrow(() -> AdminInputs.unavailable("Professional verification integration is unavailable."));
    }

    private RecordException denied(Long actor, Long id, String action, String reason, String requestId) {
        authorization.audit(actor, RESOURCE, id, action, "DENIED", reason, requestId);
        return new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", reason);
    }

    private VerificationResponse toResponse(Verification verification) {
        return new VerificationResponse(verification.getVerificationId(), verification.getDoctorId(), verification.getLabId(),
                verification.getStatus(), verification.getReviewedBy(), verification.getRemarks(), verification.getCreatedAt(),
                verification.getReviewedAt());
    }
}
