
package com.aarovya.consultation.service;

import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.appointment.repository.AppointmentRepository;

import com.aarovya.consultation.dto.ClinicalNoteRequest;
import com.aarovya.consultation.dto.ClinicalNoteResponse;

import com.aarovya.consultation.entity.ClinicalNote;
import com.aarovya.consultation.entity.Consultation;

import com.aarovya.consultation.enums.ClinicalNoteStatus;
import com.aarovya.consultation.enums.ConsultationStatus;

import com.aarovya.consultation.repository.ClinicalNoteRepository;
import com.aarovya.consultation.repository.ConsultationRepository;

import com.aarovya.doctor.entity.DoctorProfile;
import com.aarovya.doctor.enums.VerificationStatus;

import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;
import com.aarovya.integration.AuditGateway;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.security.UserRole;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
@Transactional(readOnly = true)
public class ClinicalNoteService {


    // ==========================================
    // DEPENDENCY DECLARATIONS
    // ==========================================

    private final ClinicalNoteRepository
            clinicalNoteRepository;

    private final ConsultationRepository
            consultationRepository;

    private final AppointmentRepository
            appointmentRepository;

    private final CurrentUserService
            currentUserService;

    private final AuthorizationService
            authorizationService;

    private final IdentityGateway
            identityGateway;

    private final VerificationGateway
            verificationGateway;

    private final AuditGateway
            auditGateway;

    private final EntityManager
            entityManager;


    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public ClinicalNoteService(
            ClinicalNoteRepository clinicalNoteRepository,
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway,
            EntityManager entityManager) {

        this.clinicalNoteRepository =
                clinicalNoteRepository;

        this.consultationRepository =
                consultationRepository;

        this.appointmentRepository =
                appointmentRepository;

        this.currentUserService =
                currentUserService;

        this.authorizationService =
                authorizationService;

        this.identityGateway =
                identityGateway;

        this.verificationGateway =
                verificationGateway;

        this.auditGateway =
                auditGateway;

        this.entityManager =
                entityManager;
    }


    // ==========================================
    // 1. CREATE CLINICAL NOTE
    // ==========================================

    @Transactional
    public ClinicalNoteResponse createClinicalNote(
            Long consultationId,
            ClinicalNoteRequest request) {


        // Verify authenticated doctor

        requireActiveDoctor();


        // Validate request

        ValidationUtils.requireNonNull(
                request,
                "Clinical note request");

        ValidationUtils.requirePositiveId(
                consultationId,
                "Consultation ID");


        // Validate clinical note content

        String notes =
                ValidationUtils.normalizeRequiredText(
                        request.getNotes(),
                        20000,
                        "Clinical notes");


        // Lock appointment and consultation

        Consultation consultation =
                lockConsultation(consultationId);


        // Verify assigned doctor

        DoctorProfile doctor =
                requireAssignedDoctor(consultation);


        // Only open consultations accept new notes

        requireOpenConsultation(consultation);


        // Validate previous note for revisions

        ClinicalNote previousNote = null;

        if (request.getPreviousNoteId() != null) {

            previousNote =
                    validatePreviousNote(
                            consultation,
                            doctor,
                            request.getPreviousNoteId());
        }


        // Create original or revised clinical note

        ClinicalNote clinicalNote;

        if (previousNote == null) {

            clinicalNote =
                    new ClinicalNote(
                            consultation,
                            doctor,
                            notes);

        } else {

            clinicalNote =
                    new ClinicalNote(
                            consultation,
                            doctor,
                            previousNote,
                            notes);
        }


        // Every new note begins as DRAFT

        clinicalNote.setStatus(
                ClinicalNoteStatus.DRAFT);

        clinicalNote.setFinalizedAt(null);

        clinicalNote.setCreatedAt(
                DateTimeUtils.nowUtc());


        // Persist clinical note

        ClinicalNote savedNote =
                clinicalNoteRepository.saveAndFlush(
                        clinicalNote);


        // Record audit event

        String action =
                previousNote == null
                    ? "CLINICAL_NOTE_CREATED"
                    : "CLINICAL_NOTE_REVISION_CREATED";

        recordAudit(
                savedNote,
                action);


        return toResponse(savedNote);
    }


    // ==========================================
    // 2. FINALIZE CLINICAL NOTE
    // ==========================================

    @Transactional
    public ClinicalNoteResponse finalizeClinicalNote(
            Long noteId) {


        // Verify authenticated doctor

        requireActiveDoctor();

        ValidationUtils.requirePositiveId(
                noteId,
                "Clinical note ID");


        // Retrieve existing note

        ClinicalNote existingNote =
                clinicalNoteRepository
                    .findById(noteId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Clinical note not found"));


        // Resolve consultation ID

        Long consultationId =
                existingNote.getConsultation()
                        .getConsultationId();


        // Lock appointment and consultation first

        Consultation consultation =
                lockConsultation(consultationId);


        // Verify assigned doctor

        DoctorProfile doctor =
                requireAssignedDoctor(consultation);


        // Lock clinical note

        ClinicalNote clinicalNote =
                clinicalNoteRepository
                    .findByIdForUpdate(noteId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Clinical note not found"));


        // Refresh state after acquiring lock

        entityManager.refresh(
                clinicalNote,
                LockModeType.PESSIMISTIC_WRITE);


        // Verify note belongs to consultation

        if (!Objects.equals(
                clinicalNote.getConsultation()
                        .getConsultationId(),
                consultationId)) {

            throw new ConflictException(
                    "Clinical note consultation is inconsistent");
        }


        // Verify note ownership

        if (!Objects.equals(
                clinicalNote.getDoctor().getDoctorId(),
                doctor.getDoctorId())) {

            throw new ForbiddenException(
                    "Only the clinical note owner can finalize it");
        }


        // Idempotent finalization

        if (clinicalNote.getStatus()
                == ClinicalNoteStatus.FINALIZED) {

            return toResponse(clinicalNote);
        }


        // Consultation must remain open

        requireOpenConsultation(consultation);


        // Only DRAFT notes can be finalized

        if (clinicalNote.getStatus()
                != ClinicalNoteStatus.DRAFT) {

            throw new ConflictException(
                    "Only draft clinical notes can be finalized");
        }


        // Validate existing note content

        ValidationUtils.normalizeRequiredText(
                clinicalNote.getNotes(),
                20000,
                "Clinical notes");


        // Validate previous note state

        ClinicalNote previousNote =
                clinicalNote.getPreviousNote();

        if (previousNote != null) {

            if (previousNote.getStatus()
                    != ClinicalNoteStatus.FINALIZED) {

                throw new ConflictException(
                        "Previous clinical note must be finalized");
            }

            if (!Objects.equals(
                    previousNote.getConsultation()
                            .getConsultationId(),
                    consultationId)) {

                throw new ConflictException(
                        "Previous clinical note belongs to another consultation");
            }
        }


        // Finalize clinical note

        clinicalNote.setStatus(
                ClinicalNoteStatus.FINALIZED);

        clinicalNote.setFinalizedAt(
                DateTimeUtils.nowUtc());


        // Persist finalized note

        ClinicalNote savedNote =
                clinicalNoteRepository.saveAndFlush(
                        clinicalNote);


        // Record audit event

        recordAudit(
                savedNote,
                "CLINICAL_NOTE_FINALIZED");


        return toResponse(savedNote);
    }


    // ==========================================
    // 3. VALIDATE PREVIOUS CLINICAL NOTE
    // ==========================================

    private ClinicalNote validatePreviousNote(
            Consultation consultation,
            DoctorProfile doctor,
            Long previousNoteId) {

        ValidationUtils.requirePositiveId(
                previousNoteId,
                "Previous clinical note ID");


        // Find previous note within same consultation

        ClinicalNote previousNote =
                clinicalNoteRepository
                    .findByNoteIdAndConsultation_ConsultationId(
                            previousNoteId,
                            consultation.getConsultationId())
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Previous clinical note not found"));


        // Verify previous note ownership

        if (!Objects.equals(
                previousNote.getDoctor().getDoctorId(),
                doctor.getDoctorId())) {

            throw new ForbiddenException(
                    "Previous clinical note belongs to another doctor");
        }


        // Only finalized notes can be revised

        if (previousNote.getStatus()
                != ClinicalNoteStatus.FINALIZED) {

            throw new ConflictException(
                    "Only finalized clinical notes can be revised");
        }


        // Prevent conflicting revision branches

        if (clinicalNoteRepository
                .existsByPreviousNote_NoteId(
                        previousNoteId)) {

            throw new ConflictException(
                    "Clinical note already has a revision");
        }


        return previousNote;
    }


    // ==========================================
    // 4. LOCK CONSULTATION
    // ==========================================

    private Consultation lockConsultation(
            Long consultationId) {

        ValidationUtils.requirePositiveId(
                consultationId,
                "Consultation ID");


        // Retrieve consultation

        Consultation existingConsultation =
                consultationRepository
                    .findById(consultationId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Consultation not found"));


        // Resolve linked appointment

        Long appointmentId =
                existingConsultation.getAppointment()
                        .getAppointmentId();


        // Lock appointment first

        Appointment appointment =
                appointmentRepository
                    .findByIdForUpdate(appointmentId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Appointment not found"));


        // Refresh appointment state

        entityManager.refresh(
                appointment,
                LockModeType.PESSIMISTIC_WRITE);


        // Lock consultation second

        Consultation consultation =
                consultationRepository
                    .findByIdForUpdate(consultationId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Consultation not found"));


        // Refresh consultation state

        entityManager.refresh(
                consultation,
                LockModeType.PESSIMISTIC_WRITE);


        return consultation;
    }


    // ==========================================
    // 5. VALIDATE ASSIGNED DOCTOR
    // ==========================================

    private DoctorProfile requireAssignedDoctor(
            Consultation consultation) {

        Appointment appointment =
                consultation.getAppointment();


        // Validate assignment and patient access

        authorizationService
                .requireDoctorPatientAccess(
                        appointment,
                        PatientAccessPermission
                            .CONSULTATION_PARTICIPATE);


        // Retrieve assigned doctor

        DoctorProfile doctor =
                appointment.getAvailability()
                        .getDoctor();


        // Validate local and authoritative approval

        if (doctor.getVerificationStatus()
                != VerificationStatus.APPROVED

                || !verificationGateway.isDoctorApproved(
                        doctor.getDoctorId())) {

            throw new ForbiddenException(
                    "Approved doctor profile is required");
        }


        return doctor;
    }


    // ==========================================
    // 6. VALIDATE OPEN CONSULTATION
    // ==========================================

    private void requireOpenConsultation(
            Consultation consultation) {


        // Validate consultation status

        if (consultation.getStatus()
                != ConsultationStatus.OPEN) {

            throw new ConflictException(
                    "Consultation is not open");
        }


        // Validate appointment status

        if (consultation.getAppointment().getStatus()
                != AppointmentStatus.CONFIRMED) {

            throw new ConflictException(
                    "Linked appointment is not confirmed");
        }
    }


    // ==========================================
    // 7. VALIDATE ACTIVE DOCTOR ACCOUNT
    // ==========================================

    private void requireActiveDoctor() {


        // Only doctors can manage clinical notes

        currentUserService.requireRole(
                UserRole.DOCTOR);


        // Retrieve authenticated user ID

        Long userId =
                currentUserService.getCurrentUserId();


        // Validate active account

        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Active doctor account is required");
        }
    }


    // ==========================================
    // 8. RECORD AUDIT EVENT
    // ==========================================

    private void recordAudit(
            ClinicalNote clinicalNote,
            String action) {

        auditGateway.record(

                currentUserService.getCurrentUserId(),

                clinicalNote.getConsultation()
                        .getAppointment()
                        .getPatientId(),

                "CLINICAL_NOTE",

                clinicalNote.getNoteId(),

                action,

                AuditGateway.Outcome.SUCCESS,

                null);
    }


    // ==========================================
    // 9. ENTITY TO DTO MAPPING
    // ==========================================

    private ClinicalNoteResponse toResponse(
            ClinicalNote clinicalNote) {

        Long previousNoteId =
                clinicalNote.getPreviousNote() == null
                    ? null
                    : clinicalNote.getPreviousNote()
                            .getNoteId();


        return new ClinicalNoteResponse(

                clinicalNote.getNoteId(),

                clinicalNote.getConsultation()
                        .getConsultationId(),

                clinicalNote.getDoctor()
                        .getDoctorId(),

                previousNoteId,

                clinicalNote.getNotes(),

                clinicalNote.getStatus(),

                clinicalNote.getFinalizedAt(),

                clinicalNote.getCreatedAt());
    }

}
