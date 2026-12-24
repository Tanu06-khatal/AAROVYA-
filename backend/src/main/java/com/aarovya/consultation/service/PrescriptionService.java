
package com.aarovya.consultation.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.appointment.repository.AppointmentRepository;

import com.aarovya.consultation.dto.PrescriptionRequest;
import com.aarovya.consultation.dto.PrescriptionResponse;
import com.aarovya.consultation.dto.PrescriptionItemRequest;
import com.aarovya.consultation.dto.PrescriptionItemResponse;

import com.aarovya.consultation.entity.Consultation;
import com.aarovya.consultation.entity.Prescription;
import com.aarovya.consultation.entity.PrescriptionItem;

import com.aarovya.consultation.enums.ConsultationStatus;
import com.aarovya.consultation.enums.PrescriptionStatus;

import com.aarovya.consultation.repository.ConsultationRepository;
import com.aarovya.consultation.repository.PrescriptionRepository;
import com.aarovya.consultation.repository.PrescriptionItemRepository;

import com.aarovya.doctor.entity.DoctorProfile;
import com.aarovya.doctor.enums.VerificationStatus;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.PaginationUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;
import com.aarovya.integration.AuditGateway;
import com.aarovya.notification.service.ClinicalNotificationService;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.security.UserRole;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.TypedQuery;


@Service
@Transactional(readOnly = true)
public class PrescriptionService {


    // ==========================================
    // DEPENDENCY DECLARATIONS
    // ==========================================

    private final PrescriptionRepository
            prescriptionRepository;

    private final PrescriptionItemRepository
            prescriptionItemRepository;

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

    private final ClinicalNotificationService clinicalNotifications;
    private final EntityManager
            entityManager;


    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public PrescriptionService(
            PrescriptionRepository prescriptionRepository,
            PrescriptionItemRepository prescriptionItemRepository,
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway,
            EntityManager entityManager,
            ClinicalNotificationService clinicalNotifications) {

        this.prescriptionRepository =
                prescriptionRepository;

        this.prescriptionItemRepository =
                prescriptionItemRepository;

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
        this.clinicalNotifications = clinicalNotifications;

        this.entityManager =
                entityManager;
    }


    // ==========================================
    // 1. CREATE AND ISSUE PRESCRIPTION
    // ==========================================

    @Transactional
    public PrescriptionResponse createPrescription(
            Long consultationId,
            PrescriptionRequest request) {


        // Validate authenticated doctor

        currentUserService.requireRole(
                UserRole.DOCTOR);

        requireActiveAccount();


        // Validate request

        ValidationUtils.requirePositiveId(
                consultationId,
                "Consultation ID");

        ValidationUtils.requireNonNull(
                request,
                "Prescription request");


        // Validate prescription instructions

        String instructions =
                ValidationUtils.normalizeOptionalText(
                        request.getInstructions(),
                        5000,
                        "Prescription instructions");


        // Validate medicine list

        ValidationUtils.requireNonEmpty(
                request.getItems(),
                "Prescription items");

        ValidationUtils.requireMaxSize(
                request.getItems(),
                50,
                "Prescription items");


        // Lock appointment and consultation

        Consultation consultation =
                lockConsultation(consultationId);


        // Validate assigned doctor

        DoctorProfile doctor =
                requireAssignedDoctor(
                        consultation,
                        PatientAccessPermission
                            .CONSULTATION_PARTICIPATE);


        // Validate consultation status

        requireOpenConsultation(consultation);


        // Validate previous prescription

        Prescription previousPrescription = null;

        if (request.getPreviousPrescriptionId() != null) {

            previousPrescription =
                    validatePreviousPrescription(
                            consultation,
                            doctor,
                            request.getPreviousPrescriptionId());
        }


        // Create original or revised prescription

        Prescription prescription;

        if (previousPrescription == null) {

            prescription =
                    new Prescription(
                            consultation,
                            doctor,
                            instructions);

        } else {

            prescription =
                    new Prescription(
                            consultation,
                            doctor,
                            previousPrescription,
                            instructions);
        }


        // Initial status must be DRAFT

        prescription.setStatus(
                PrescriptionStatus.DRAFT);

        prescription.setIssuedAt(
                DateTimeUtils.nowUtc());


        // Validate and prepare medicine items

        List<PrescriptionItem> items =
                new ArrayList<>();

        for (PrescriptionItemRequest itemRequest
                : request.getItems()) {

            items.add(
                    createPrescriptionItem(
                            prescription,
                            itemRequest));
        }


        // Save parent prescription first

        Prescription savedPrescription =
                prescriptionRepository.saveAndFlush(
                        prescription);


        // Associate items with saved prescription

        for (PrescriptionItem item : items) {

            item.setPrescription(
                    savedPrescription);
        }


        // Insert all medicine items while DRAFT

        List<PrescriptionItem> savedItems =
                prescriptionItemRepository
                        .saveAllAndFlush(items);


        // Validate persisted medicine items

        long itemCount =
                prescriptionItemRepository
                    .countByPrescription_PrescriptionId(
                            savedPrescription
                                .getPrescriptionId());

        if (itemCount != items.size()
                || itemCount < 1
                || itemCount > 50) {

            throw new ConflictException(
                    "Prescription medicine items are inconsistent");
        }


        // Issue prescription only after saving items

        savedPrescription.setStatus(
                PrescriptionStatus.ISSUED);

        savedPrescription.setIssuedAt(
                DateTimeUtils.nowUtc());


        // Persist issued prescription

        savedPrescription =
                prescriptionRepository.saveAndFlush(
                        savedPrescription);


        // Record audit event

        String action =
                previousPrescription == null
                    ? "PRESCRIPTION_ISSUED"
                    : "PRESCRIPTION_REVISION_ISSUED";

        recordAudit(
                savedPrescription,
                action);

        clinicalNotifications.prescriptionIssued(savedPrescription.getConsultation()
                .getAppointment().getPatientId());

        // Return response

        return toResponse(
                savedPrescription,
                savedItems);
    }


    // ==========================================
    // 2. GET PRESCRIPTION HISTORY
    // ==========================================

    public PageResponse<PrescriptionResponse> getPatientPrescriptions(Long patientId, int page, int size) {
        requireActiveAccount();
        ValidationUtils.requirePositiveId(patientId, "Patient ID");
        authorizationService.requirePatientOrGuardianAccess(patientId, PatientAccessPermission.PRESCRIPTION_READ);
        Pageable pageable = PaginationUtils.create(page, size,
                Sort.by(Sort.Order.desc("issuedAt"), Sort.Order.desc("prescriptionId")));
        var prescriptions = prescriptionRepository.findByConsultation_Appointment_PatientIdAndStatusOrderByIssuedAtDesc(
                patientId, PrescriptionStatus.ISSUED, pageable);
        return PageResponse.from(prescriptions.map(prescription -> toResponse(prescription,
                prescriptionItemRepository.findByPrescription_PrescriptionIdOrderByItemIdAsc(prescription.getPrescriptionId()))));
    }

    public PageResponse<PrescriptionResponse>
            getPrescriptions(
                    Long consultationId,
                    int page,
                    int size) {


        // Validate authenticated account

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                consultationId,
                "Consultation ID");


        // Validate pagination

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size,
                        Sort.by(
                            Sort.Order.desc("issuedAt"),
                            Sort.Order.desc("prescriptionId")));


        // Retrieve consultation

        Consultation consultation =
                consultationRepository
                    .findById(consultationId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Consultation not found"));


        // Validate prescription access

        requirePrescriptionAccess(
                consultation);


        // Retrieve only issued prescriptions

        TypedQuery<Prescription> query =
                entityManager.createQuery(
                    """
                    SELECT p
                    FROM Prescription p
                    WHERE p.consultation.consultationId
                          = :consultationId
                    AND p.status = :status
                    ORDER BY p.issuedAt DESC,
                             p.prescriptionId DESC
                    """,
                    Prescription.class);


        query.setParameter(
                "consultationId",
                consultationId);

        query.setParameter(
                "status",
                PrescriptionStatus.ISSUED);


        // Validate pagination offset

        if (pageable.getOffset() > Integer.MAX_VALUE) {

            throw new com.aarovya.clinical.exception.BadRequestException(
                    "Requested page offset is too large");
        }


        // Apply pagination

        query.setFirstResult(
                (int) pageable.getOffset());

        query.setMaxResults(
                pageable.getPageSize());


        // Retrieve prescription records

        List<Prescription> prescriptions =
                query.getResultList();


        // Count issued prescriptions

        long totalElements =
                prescriptionRepository
                    .countByConsultation_ConsultationIdAndStatus(
                            consultationId,
                            PrescriptionStatus.ISSUED);


        // Convert result into Spring Data Page

        Page<Prescription> prescriptionPage =
                new org.springframework.data.domain.PageImpl<>(
                        prescriptions,
                        pageable,
                        totalElements);


        // Convert entities into response DTOs

        return PageResponse.from(
                prescriptionPage.map(prescription -> {

                    List<PrescriptionItem> items =
                            prescriptionItemRepository
                                .findByPrescription_PrescriptionIdOrderByItemIdAsc(
                                    prescription.getPrescriptionId());

                    return toResponse(
                            prescription,
                            items);
                }));
    }


    // ==========================================
    // 3. CREATE PRESCRIPTION ITEM
    // ==========================================

    private PrescriptionItem createPrescriptionItem(
            Prescription prescription,
            PrescriptionItemRequest request) {


        // Validate medicine item

        ValidationUtils.requireNonNull(
                request,
                "Prescription item");


        // Validate medicine name

        String medicineName =
                ValidationUtils.normalizeRequiredText(
                        request.getMedicineName(),
                        200,
                        "Medicine name");


        // Validate dosage

        String dosage =
                ValidationUtils.normalizeRequiredText(
                        request.getDosage(),
                        100,
                        "Dosage");


        // Validate frequency

        String frequency =
                ValidationUtils.normalizeRequiredText(
                        request.getFrequency(),
                        100,
                        "Frequency");


        // Validate duration

        String duration =
                ValidationUtils.normalizeRequiredText(
                        request.getDuration(),
                        100,
                        "Duration");


        // Validate additional instructions

        String instructions =
                ValidationUtils.normalizeOptionalText(
                        request.getInstructions(),
                        2000,
                        "Medicine instructions");


        return new PrescriptionItem(
                prescription,
                medicineName,
                dosage,
                frequency,
                duration,
                instructions);
    }


    // ==========================================
    // 4. VALIDATE PREVIOUS PRESCRIPTION
    // ==========================================

    private Prescription validatePreviousPrescription(
            Consultation consultation,
            DoctorProfile doctor,
            Long previousPrescriptionId) {


        // Validate previous prescription ID

        ValidationUtils.requirePositiveId(
                previousPrescriptionId,
                "Previous prescription ID");


        // Find previous prescription
        // within the same consultation

        Prescription previousPrescription =
                prescriptionRepository
                    .findByPrescriptionIdAndConsultation_ConsultationId(
                            previousPrescriptionId,
                            consultation.getConsultationId())
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Previous prescription not found"));


        // Validate doctor ownership

        if (!Objects.equals(
                previousPrescription.getDoctor()
                        .getDoctorId(),
                doctor.getDoctorId())) {

            throw new ForbiddenException(
                    "Previous prescription belongs to another doctor");
        }


        // Only issued prescriptions can be revised

        if (previousPrescription.getStatus()
                != PrescriptionStatus.ISSUED) {

            throw new ConflictException(
                    "Only issued prescriptions can be revised");
        }


        // Prevent conflicting revision branches

        if (prescriptionRepository
                .existsByPreviousPrescription_PrescriptionId(
                        previousPrescriptionId)) {

            throw new ConflictException(
                    "Prescription already has a revision");
        }


        return previousPrescription;
    }


    // ==========================================
    // 5. LOCK CONSULTATION
    // ==========================================

    private Consultation lockConsultation(
            Long consultationId) {


        // Retrieve consultation

        Consultation existingConsultation =
                consultationRepository
                    .findById(consultationId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Consultation not found"));


        // Resolve appointment ID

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
    // 6. VALIDATE ASSIGNED DOCTOR
    // ==========================================

    private DoctorProfile requireAssignedDoctor(
            Consultation consultation,
            PatientAccessPermission permission) {


        // Validate assigned doctor and patient access

        Appointment appointment =
                consultation.getAppointment();

        authorizationService
                .requireDoctorPatientAccess(
                        appointment,
                        permission);


        // Retrieve assigned doctor

        DoctorProfile doctor =
                appointment.getAvailability()
                        .getDoctor();


        // Validate doctor verification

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
    // 7. VALIDATE PRESCRIPTION ACCESS
    // ==========================================

    private void requirePrescriptionAccess(
            Consultation consultation) {

        Appointment appointment =
                consultation.getAppointment();


        // Assigned doctor access

        if (currentUserService.hasRole(
                    UserRole.DOCTOR)

                && Objects.equals(
                    currentUserService.getCurrentUserId(),
                    appointment.getAvailability()
                        .getDoctor().getUserId())) {

            requireAssignedDoctor(
                    consultation,
                    PatientAccessPermission
                        .PRESCRIPTION_READ);

            return;
        }


        // Patient or authorized guardian access

        authorizationService
                .requirePatientOrGuardianAccess(
                        appointment.getPatientId(),
                        PatientAccessPermission
                            .PRESCRIPTION_READ);
    }


    // ==========================================
    // 8. VALIDATE OPEN CONSULTATION
    // ==========================================

    private void requireOpenConsultation(
            Consultation consultation) {


        // Consultation must be OPEN

        if (consultation.getStatus()
                != ConsultationStatus.OPEN) {

            throw new ConflictException(
                    "Consultation is not open");
        }


        // Appointment must be CONFIRMED

        if (consultation.getAppointment()
                .getStatus()
                != AppointmentStatus.CONFIRMED) {

            throw new ConflictException(
                    "Linked appointment is not confirmed");
        }
    }


    // ==========================================
    // 9. VALIDATE ACTIVE ACCOUNT
    // ==========================================

    private void requireActiveAccount() {

        Long userId =
                currentUserService.getCurrentUserId();

        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }
    }


    // ==========================================
    // 10. RECORD AUDIT EVENT
    // ==========================================

    private void recordAudit(
            Prescription prescription,
            String action) {

        auditGateway.record(

                currentUserService.getCurrentUserId(),

                prescription.getConsultation()
                        .getAppointment()
                        .getPatientId(),

                "PRESCRIPTION",

                prescription.getPrescriptionId(),

                action,

                AuditGateway.Outcome.SUCCESS,

                null);
    }


    // ==========================================
    // 11. PRESCRIPTION ENTITY TO DTO
    // ==========================================

    private PrescriptionResponse toResponse(
            Prescription prescription,
            List<PrescriptionItem> items) {


        // Resolve previous prescription ID

        Long previousPrescriptionId =
                prescription.getPreviousPrescription()
                        == null
                    ? null
                    : prescription.getPreviousPrescription()
                        .getPrescriptionId();


        // Convert medicine items

        List<PrescriptionItemResponse> itemResponses =
                items.stream()

                    .sorted(java.util.Comparator.comparing(
                            PrescriptionItem::getItemId))

                    .map(this::toItemResponse)

                    .toList();


        // Create prescription response

        return new PrescriptionResponse(

                prescription.getPrescriptionId(),

                prescription.getConsultation()
                        .getConsultationId(),

                prescription.getDoctor()
                        .getDoctorId(),

                prescription.getConsultation()
                        .getAppointment()
                        .getPatientId(),

                previousPrescriptionId,

                prescription.getInstructions(),

                prescription.getStatus(),

                prescription.getIssuedAt(),

                itemResponses);
    }


    // ==========================================
    // 12. PRESCRIPTION ITEM ENTITY TO DTO
    // ==========================================

    private PrescriptionItemResponse toItemResponse(
            PrescriptionItem item) {

        return new PrescriptionItemResponse(

                item.getItemId(),

                item.getMedicineName(),

                item.getDosage(),

                item.getFrequency(),

                item.getDuration(),

                item.getInstructions());
    }

}
