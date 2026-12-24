
package com.aarovya.consultation.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.appointment.repository.AppointmentRepository;

import com.aarovya.consultation.dto.ConsultationResponse;
import com.aarovya.consultation.dto.ConsultationMessageRequest;
import com.aarovya.consultation.dto.ConsultationMessageResponse;

import com.aarovya.consultation.entity.Consultation;
import com.aarovya.consultation.entity.ConsultationMessage;

import com.aarovya.consultation.enums.ConsultationStatus;

import com.aarovya.consultation.repository.ConsultationRepository;
import com.aarovya.consultation.repository.ConsultationMessageRepository;

import com.aarovya.doctor.entity.DoctorProfile;
import com.aarovya.doctor.entity.DoctorAvailability;
import com.aarovya.doctor.enums.AvailabilityStatus;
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

import com.aarovya.payment.enums.PaymentStatus;
import com.aarovya.payment.repository.PaymentRepository;


@Service
@Transactional(readOnly = true)
public class ConsultationService {


    // ==========================================
    // DEPENDENCY DECLARATIONS
    // ==========================================

    private final ConsultationRepository
            consultationRepository;

    private final ConsultationMessageRepository
            messageRepository;

    private final AppointmentRepository
            appointmentRepository;

    private final PaymentRepository
            paymentRepository;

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

    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public ConsultationService(
            ConsultationRepository consultationRepository,
            ConsultationMessageRepository messageRepository,
            AppointmentRepository appointmentRepository,
            PaymentRepository paymentRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway,
            ClinicalNotificationService clinicalNotifications) {

        this.consultationRepository =
                consultationRepository;

        this.messageRepository =
                messageRepository;

        this.appointmentRepository =
                appointmentRepository;

        this.paymentRepository =
                paymentRepository;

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
    }


    // ==========================================
    // 1. START CONSULTATION
    // ==========================================

    @Transactional
    public ConsultationResponse startConsultation(
            Long appointmentId) {

        requireActiveAccount();

        currentUserService.requireRole(
                UserRole.DOCTOR);

        ValidationUtils.requirePositiveId(
                appointmentId,
                "Appointment ID");


        // Lock appointment before creating consultation

        Appointment appointment =
                appointmentRepository
                        .findByIdForUpdate(appointmentId)
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Appointment not found"));


        // Verify assigned doctor and patient permission

        requireAssignedDoctor(
                appointment,
                PatientAccessPermission.CONSULTATION_PARTICIPATE);


        // Check existing consultation

        Optional<Consultation> existing =
                consultationRepository
                    .findByAppointment_AppointmentId(
                            appointmentId);

        if (existing.isPresent()) {

            Consultation consultation = existing.get();

            if (consultation.getStatus()
                    == ConsultationStatus.OPEN
                    && appointment.getStatus()
                    == AppointmentStatus.CONFIRMED) {

                return toResponse(consultation);
            }

            throw new ConflictException(
                    "Consultation already exists for this appointment");
        }


        // Only confirmed appointments are eligible

        if (appointment.getStatus()
                != AppointmentStatus.CONFIRMED) {

            throw new ConflictException(
                    "Only confirmed appointments can start consultation");
        }


        // Validate reserved doctor availability

        DoctorAvailability availability =
                appointment.getAvailability();

        if (availability.getStatus()
                != AvailabilityStatus.BOOKED) {

            throw new ConflictException(
                    "Appointment availability is not reserved");
        }


        // Validate consultation start window

        OffsetDateTime now =
                DateTimeUtils.nowUtc();

        if (now.isBefore(
                availability.getStartTime())) {

            throw new ConflictException(
                    "Consultation cannot start before scheduled time");
        }

        if (!now.isBefore(
                availability.getEndTime())) {

            throw new ConflictException(
                    "Scheduled consultation time has ended");
        }


        // Recheck required payment

        requirePaymentCompleted(appointment);


        // Create consultation

        Consultation consultation =
                new Consultation(appointment);

        consultation.setStatus(
                ConsultationStatus.OPEN);

        consultation.setStartedAt(now);


        // Persist consultation

        Consultation savedConsultation =
                consultationRepository.saveAndFlush(
                        consultation);


        // Record audit event

        recordAudit(
                savedConsultation,
                "CONSULTATION_STARTED");

        clinicalNotifications.consultationStarted(appointment.getPatientId());

        return toResponse(savedConsultation);
    }


    // ==========================================
    // 2. GET CONSULTATION DETAILS
    // ==========================================

    public ConsultationResponse getConsultationByAppointmentId(Long appointmentId) {
        requireActiveAccount();
        ValidationUtils.requirePositiveId(appointmentId, "Appointment ID");
        Consultation consultation = consultationRepository.findByAppointment_AppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Consultation not found"));
        requireConsultationAccess(consultation, PatientAccessPermission.CONSULTATION_READ);
        return toResponse(consultation);
    }

    public ConsultationResponse getConsultationById(
            Long consultationId) {

        requireActiveAccount();

        Consultation consultation =
                findConsultation(consultationId);


        // Verify authorized access

        requireConsultationAccess(
                consultation,
                PatientAccessPermission.CONSULTATION_READ);


        return toResponse(consultation);
    }


    // ==========================================
    // 3. SEND CONSULTATION MESSAGE
    // ==========================================

    @Transactional
    public ConsultationMessageResponse sendMessage(
            Long consultationId,
            ConsultationMessageRequest request) {

        requireActiveAccount();

        ValidationUtils.requireNonNull(
                request,
                "Message request");


        // Validate message content

        String messageText =
                ValidationUtils.normalizeRequiredText(
                        request.getMessage(),
                        5000,
                        "Message");


        // Lock appointment and consultation

        Consultation consultation =
                lockConsultation(consultationId);


        // Verify participant permissions

        requireConsultationAccess(
                consultation,
                PatientAccessPermission.CONSULTATION_PARTICIPATE);


        // Only open consultations accept messages

        requireOpenConsultation(consultation);


        // Sender ID comes from authenticated user

        Long senderId =
                currentUserService.getCurrentUserId();


        // Create message

        ConsultationMessage message =
                new ConsultationMessage(
                        consultation,
                        senderId,
                        messageText);

        message.setSentAt(
                DateTimeUtils.nowUtc());


        // Persist message

        ConsultationMessage savedMessage =
                messageRepository.saveAndFlush(message);


        // Record audit metadata only

        auditGateway.record(
                senderId,
                consultation.getAppointment().getPatientId(),
                "CONSULTATION_MESSAGE",
                savedMessage.getMessageId(),
                "CONSULTATION_MESSAGE_SENT",
                AuditGateway.Outcome.SUCCESS,
                null);


        return toMessageResponse(savedMessage);
    }


    // ==========================================
    // 4. GET CONSULTATION MESSAGES
    // ==========================================

    public PageResponse<ConsultationMessageResponse>
            getMessages(
                    Long consultationId,
                    int page,
                    int size) {

        requireActiveAccount();

        Consultation consultation =
                findConsultation(consultationId);


        // Verify access before reading messages

        requireConsultationAccess(
                consultation,
                PatientAccessPermission.CONSULTATION_READ);


        // Validate pagination

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size);


        // Retrieve messages in chronological order

        Page<ConsultationMessage> messages =
                messageRepository
                    .findByConsultation_ConsultationIdOrderBySentAtAscMessageIdAsc(
                            consultationId,
                            pageable);


        // Convert entity page into DTO page

        return PageResponse.from(
                messages.map(this::toMessageResponse));
    }


    // ==========================================
    // 5. CLOSE CONSULTATION
    // ==========================================

    @Transactional
    public ConsultationResponse closeConsultation(
            Long consultationId) {

        requireActiveAccount();

        currentUserService.requireRole(
                UserRole.DOCTOR);


        // Lock appointment and consultation

        Consultation consultation =
                lockConsultation(consultationId);

        Appointment appointment =
                consultation.getAppointment();


        // Verify assigned doctor

        requireAssignedDoctor(
                appointment,
                PatientAccessPermission.CONSULTATION_PARTICIPATE);


        // Idempotent close operation

        if (consultation.getStatus()
                == ConsultationStatus.COMPLETED) {

            if (appointment.getStatus()
                    != AppointmentStatus.COMPLETED) {

                throw new ConflictException(
                        "Consultation and appointment states are inconsistent");
            }

            return toResponse(consultation);
        }


        // Validate current state

        requireOpenConsultation(consultation);


        // Complete consultation

        consultation.setStatus(
                ConsultationStatus.COMPLETED);

        consultation.setCompletedAt(
                DateTimeUtils.nowUtc());


        // Complete linked appointment

        appointment.setStatus(
                AppointmentStatus.COMPLETED);


        // Persist both records in one transaction

        consultationRepository.saveAndFlush(
                consultation);

        appointmentRepository.saveAndFlush(
                appointment);


        // Record audit events

        recordAudit(
                consultation,
                "CONSULTATION_COMPLETED");

        auditGateway.record(
                currentUserService.getCurrentUserId(),
                appointment.getPatientId(),
                "APPOINTMENT",
                appointment.getAppointmentId(),
                "APPOINTMENT_COMPLETED",
                AuditGateway.Outcome.SUCCESS,
                null);

        clinicalNotifications.consultationCompleted(appointment.getPatientId());

        return toResponse(consultation);
    }


    // ==========================================
    // 6. FIND CONSULTATION
    // ==========================================

    private Consultation findConsultation(
            Long consultationId) {

        ValidationUtils.requirePositiveId(
                consultationId,
                "Consultation ID");

        return consultationRepository
                .findById(consultationId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Consultation not found"));
    }


    // ==========================================
    // 7. LOCK CONSULTATION
    // ==========================================

    private Consultation lockConsultation(
            Long consultationId) {

        Consultation existing =
                findConsultation(consultationId);

        Long appointmentId =
                existing.getAppointment()
                        .getAppointmentId();


        // Lock appointment first

        appointmentRepository
                .findByIdForUpdate(appointmentId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Appointment not found"));


        // Lock consultation second

        return consultationRepository
                .findByIdForUpdate(consultationId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Consultation not found"));
    }


    // ==========================================
    // 8. VERIFY CONSULTATION ACCESS
    // ==========================================

    private void requireConsultationAccess(
            Consultation consultation,
            PatientAccessPermission permission) {

        Appointment appointment =
                consultation.getAppointment();

        DoctorProfile doctor =
                appointment.getAvailability()
                        .getDoctor();

        Long currentUserId =
                currentUserService.getCurrentUserId();


        // Assigned doctor access

        if (currentUserService.hasRole(
                UserRole.DOCTOR)
                && Objects.equals(
                        currentUserId,
                        doctor.getUserId())) {

            requireAssignedDoctor(
                    appointment,
                    permission);

            return;
        }


        // Patient or authorized guardian access

        authorizationService
                .requirePatientOrGuardianAccess(
                        appointment.getPatientId(),
                        permission);
    }


    // ==========================================
    // 9. VERIFY ASSIGNED DOCTOR
    // ==========================================

    private void requireAssignedDoctor(
            Appointment appointment,
            PatientAccessPermission permission) {

        authorizationService
                .requireDoctorPatientAccess(
                        appointment,
                        permission);

        DoctorProfile doctor =
                appointment.getAvailability()
                        .getDoctor();

        if (doctor.getVerificationStatus()
                != VerificationStatus.APPROVED
                || !verificationGateway.isDoctorApproved(
                        doctor.getDoctorId())) {

            throw new ForbiddenException(
                    "Approved doctor profile is required");
        }
    }


    // ==========================================
    // 10. VALIDATE OPEN CONSULTATION
    // ==========================================

    private void requireOpenConsultation(
            Consultation consultation) {

        if (consultation.getStatus()
                != ConsultationStatus.OPEN) {

            throw new ConflictException(
                    "Consultation is not open");
        }

        if (consultation.getAppointment().getStatus()
                != AppointmentStatus.CONFIRMED) {

            throw new ConflictException(
                    "Linked appointment is not confirmed");
        }
    }


    // ==========================================
    // 11. VALIDATE ACTIVE USER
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
    // 12. VALIDATE PAYMENT
    // ==========================================

    private void requirePaymentCompleted(
            Appointment appointment) {

        if (appointment.getPriceAtBooking()
                .compareTo(BigDecimal.ZERO) == 0) {

            return;
        }

        boolean validPayment =
                paymentRepository
                    .findByAppointment_AppointmentIdAndStatusIn(
                        appointment.getAppointmentId(),
                        List.of(PaymentStatus.SUCCESS))
                    .stream()
                    .anyMatch(payment ->
                        payment.getAmount().compareTo(
                            appointment.getPriceAtBooking()) == 0
                        && "INR".equals(
                            payment.getCurrency()));

        if (!validPayment) {

            throw new ConflictException(
                    "Successful appointment payment is required");
        }
    }


    // ==========================================
    // 13. RECORD AUDIT EVENT
    // ==========================================

    private void recordAudit(
            Consultation consultation,
            String action) {

        auditGateway.record(
                currentUserService.getCurrentUserId(),
                consultation.getAppointment().getPatientId(),
                "CONSULTATION",
                consultation.getConsultationId(),
                action,
                AuditGateway.Outcome.SUCCESS,
                null);
    }


    // ==========================================
    // 14. CONSULTATION ENTITY TO DTO
    // ==========================================

    private ConsultationResponse toResponse(
            Consultation consultation) {

        Appointment appointment =
                consultation.getAppointment();

        DoctorAvailability availability =
                appointment.getAvailability();

        return new ConsultationResponse(
                consultation.getConsultationId(),
                appointment.getAppointmentId(),
                appointment.getPatientId(),
                availability.getDoctor().getDoctorId(),
                availability.getConsultationMode(),
                consultation.getStatus(),
                consultation.getStartedAt(),
                consultation.getCompletedAt(),
                consultation.getCreatedAt());
    }


    // ==========================================
    // 15. MESSAGE ENTITY TO DTO
    // ==========================================

    private ConsultationMessageResponse toMessageResponse(
            ConsultationMessage message) {

        return new ConsultationMessageResponse(
                message.getMessageId(),
                message.getConsultation()
                        .getConsultationId(),
                message.getSenderId(),
                message.getMessage(),
                message.getSentAt());
    }

}
