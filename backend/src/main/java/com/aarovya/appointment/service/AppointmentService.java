package com.aarovya.appointment.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

import com.aarovya.notification.service.AppointmentNotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.appointment.dto.AppointmentRequest;
import com.aarovya.appointment.dto.AppointmentResponse;
import com.aarovya.appointment.dto.CancelRequest;
import com.aarovya.appointment.dto.RescheduleRequest;

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.appointment.repository.AppointmentRepository;

import com.aarovya.consultation.repository.ConsultationRepository;

import com.aarovya.doctor.entity.DoctorAvailability;
import com.aarovya.doctor.entity.DoctorProfile;
import com.aarovya.doctor.enums.AvailabilityStatus;
import com.aarovya.doctor.enums.VerificationStatus;
import com.aarovya.doctor.repository.DoctorAvailabilityRepository;
import com.aarovya.doctor.repository.DoctorProfileRepository;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.PaginationUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.BadRequestException;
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

import com.aarovya.payment.enums.PaymentStatus;
import com.aarovya.payment.repository.PaymentRepository;


@Service
@Transactional(readOnly = true)
public class AppointmentService {


    // ==========================================
    // ACTIVE APPOINTMENT STATUSES
    // ==========================================

    private static final List<AppointmentStatus>
            ACTIVE_STATUSES = List.of(
                    AppointmentStatus.REQUESTED,
                    AppointmentStatus.CONFIRMED);


    // ==========================================
    // DEPENDENCY DECLARATIONS
    // ==========================================

    private final AppointmentRepository
            appointmentRepository;

    private final DoctorAvailabilityRepository
            availabilityRepository;

    private final DoctorProfileRepository
            doctorProfileRepository;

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

    private final ConsultationRepository
            consultationRepository;
    private final AppointmentNotificationService
            appointmentNotificationService;


    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            DoctorAvailabilityRepository availabilityRepository,
            DoctorProfileRepository doctorProfileRepository,
            PaymentRepository paymentRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway,
            ConsultationRepository consultationRepository,
            AppointmentNotificationService appointmentNotificationService) {

        this.appointmentRepository =
                appointmentRepository;

        this.availabilityRepository =
                availabilityRepository;

        this.doctorProfileRepository =
                doctorProfileRepository;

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

        this.consultationRepository =
                consultationRepository;

        this.appointmentNotificationService =
                appointmentNotificationService;
    }


    // ==========================================
    // 1. CREATE APPOINTMENT
    // ==========================================

    @Transactional
    public AppointmentResponse createAppointment(
            AppointmentRequest request,
            Long requestedPatientId) {

        requireActiveAccount();

        ValidationUtils.requireNonNull(
                request,
                "Appointment request");


        // Resolve patient identity

        Long patientId = resolvePatientId(
                requestedPatientId,
                PatientAccessPermission.APPOINTMENT_MANAGE);


        // Validate availability ID

        ValidationUtils.requirePositiveId(
                request.getAvailabilityId(),
                "Availability ID");


        // Validate appointment reason

        String reason =
                ValidationUtils.normalizeOptionalText(
                        request.getReason(),
                        2000,
                        "Appointment reason");


        // Lock selected availability

        DoctorAvailability availability =
                lockAvailability(
                        request.getAvailabilityId());


        // Validate selected slot

        requireBookableSlot(availability);


        // Capture original consultation fee

        BigDecimal priceAtBooking =
                availability.getDoctor()
                        .getConsultationFee();

        ValidationUtils.requireValidMoney(
                priceAtBooking,
                "Consultation fee");


        // Create appointment

        Appointment appointment =
                new Appointment(
                        patientId,
                        availability,
                        reason,
                        priceAtBooking);

        appointment.setStatus(
                AppointmentStatus.REQUESTED);


        // Reserve doctor availability

        availability.setStatus(
                AvailabilityStatus.BOOKED);

        availabilityRepository.saveAndFlush(
                availability);


        // Persist appointment

        Appointment savedAppointment =
                appointmentRepository.saveAndFlush(
                        appointment);


        // Record audit event

        recordAudit(
                savedAppointment,
                "APPOINTMENT_CREATED");

        appointmentNotificationService.appointmentBooked(savedAppointment);


        return toResponse(savedAppointment);
    }


    // ==========================================
    // 2. GET AUTHORIZED APPOINTMENTS
    // ==========================================

    public PageResponse<AppointmentResponse>
            getAppointments(
                    Long requestedPatientId,
                    AppointmentStatus status,
                    int page,
                    int size) {

        requireActiveAccount();


        // Validate pagination

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size,
                        Sort.by(
                            Sort.Order.desc("createdAt"),
                            Sort.Order.desc("appointmentId")));

        Page<Appointment> appointments;


        // Doctor appointment dashboard

        if (currentUserService.hasRole(
                    UserRole.DOCTOR)
                && requestedPatientId == null) {

            DoctorProfile doctor =
                    doctorProfileRepository
                        .findByUserId(
                            currentUserService
                                .getCurrentUserId())
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                "Doctor profile not found"));


            // Validate doctor approval

            authorizationService
                    .requireApprovedDoctor(doctor);

            requireDoctorApproval(doctor);


            // Retrieve doctor appointments

            if (status == null) {

                appointments =
                    appointmentRepository
                        .findByAvailability_Doctor_DoctorIdOrderByCreatedAtDesc(
                                doctor.getDoctorId(),
                                pageable);

            } else {

                appointments =
                    appointmentRepository
                        .findByAvailability_Doctor_DoctorIdAndStatusOrderByCreatedAtDesc(
                                doctor.getDoctorId(),
                                status,
                                pageable);
            }


            // Verify patient access permissions

            for (Appointment appointment
                    : appointments.getContent()) {

                authorizationService
                    .requireDoctorPatientAccess(
                        appointment,
                        PatientAccessPermission.APPOINTMENT_READ);
            }

        } else {


            // Patient or guardian appointment history

            Long patientId = resolvePatientId(
                    requestedPatientId,
                    PatientAccessPermission.APPOINTMENT_READ);


            // Retrieve patient appointments

            if (status == null) {

                appointments =
                    appointmentRepository
                        .findByPatientIdOrderByCreatedAtDesc(
                                patientId,
                                pageable);

            } else {

                appointments =
                    appointmentRepository
                        .findByPatientIdAndStatusOrderByCreatedAtDesc(
                                patientId,
                                status,
                                pageable);
            }
        }


        // Convert entities into DTOs

        return PageResponse.from(
                appointments.map(this::toResponse));
    }


    // ==========================================
    // 3. GET APPOINTMENT BY ID
    // ==========================================

    public AppointmentResponse getAppointmentById(
            Long appointmentId) {

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                appointmentId,
                "Appointment ID");


        // Retrieve appointment

        Appointment appointment =
                appointmentRepository
                    .findById(appointmentId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Appointment not found"));


        // Validate authorized access

        requireAppointmentAccess(
                appointment,
                PatientAccessPermission.APPOINTMENT_READ);


        return toResponse(appointment);
    }


    // ==========================================
    // 4. CONFIRM APPOINTMENT
    // ==========================================

    @Transactional
    public AppointmentResponse confirmAppointment(
            Long appointmentId) {

        requireActiveAccount();

        currentUserService.requireRole(
                UserRole.DOCTOR);


        // Lock appointment

        Appointment appointment =
                lockAppointment(appointmentId);


        // Validate assigned doctor

        authorizationService
                .requireDoctorPatientAccess(
                        appointment,
                        PatientAccessPermission.APPOINTMENT_MANAGE);

        requireDoctorApproval(
                appointment.getAvailability()
                        .getDoctor());


        // Idempotent confirmation

        if (appointment.getStatus()
                == AppointmentStatus.CONFIRMED) {

            return toResponse(appointment);
        }


        // Validate current status

        if (appointment.getStatus()
                != AppointmentStatus.REQUESTED) {

            throw new ConflictException(
                    "Only requested appointments can be confirmed");
        }


        // Lock reserved availability

        DoctorAvailability availability =
                lockAvailability(
                    appointment.getAvailability()
                            .getAvailabilityId());

        requireFutureBookedSlot(availability);


        // Validate required payment

        requirePaymentCompleted(appointment);


        // Confirm appointment

        appointment.setStatus(
                AppointmentStatus.CONFIRMED);


        // Persist appointment

        Appointment savedAppointment =
                appointmentRepository.saveAndFlush(
                        appointment);


        // Record audit event

        recordAudit(
                savedAppointment,
                "APPOINTMENT_CONFIRMED");

        appointmentNotificationService.appointmentConfirmed(savedAppointment);


        return toResponse(savedAppointment);
    }


    // ==========================================
    // 5. CANCEL APPOINTMENT
    // ==========================================

    @Transactional
    public AppointmentResponse cancelAppointment(
            Long appointmentId,
            CancelRequest request) {

        requireActiveAccount();


        // Validate cancellation request

        ValidationUtils.requireNonNull(
                request,
                "Cancellation request");

        ValidationUtils.normalizeRequiredText(
                request.getReason(),
                500,
                "Cancellation reason");


        // Lock appointment

        Appointment appointment =
                lockAppointment(appointmentId);


        // Validate authorized access

        requireAppointmentAccess(
                appointment,
                PatientAccessPermission.APPOINTMENT_MANAGE);


        // Idempotent cancellation

        if (appointment.getStatus()
                == AppointmentStatus.CANCELLED) {

            return toResponse(appointment);
        }


        // Validate active appointment
        // and consultation existence

        requireActiveAppointment(appointment);


        // Lock current availability

        DoctorAvailability availability =
                lockAvailability(
                    appointment.getAvailability()
                            .getAvailabilityId());

        requireFutureBookedSlot(availability);


        // Validate payment reconciliation

        requireNoUnresolvedPayment(appointment);


        // Cancel appointment

        appointment.setStatus(
                AppointmentStatus.CANCELLED);

        appointmentRepository.saveAndFlush(
                appointment);


        // Verify doctor eligibility

        DoctorProfile doctor =
                availability.getDoctor();

        boolean doctorEligible =
                doctor.getVerificationStatus()
                        == VerificationStatus.APPROVED

                && verificationGateway.isDoctorApproved(
                        doctor.getDoctorId())

                && identityGateway.isUserActive(
                        doctor.getUserId());


        // Release or cancel availability

        availability.setStatus(
                doctorEligible
                    ? AvailabilityStatus.AVAILABLE
                    : AvailabilityStatus.CANCELLED);

        availabilityRepository.saveAndFlush(
                availability);


        // Record audit event

        recordAudit(
                appointment,
                "APPOINTMENT_CANCELLED");

        appointmentNotificationService.appointmentCancelled(appointment);


        return toResponse(appointment);
    }


    // ==========================================
    // 6. RESCHEDULE APPOINTMENT
    // ==========================================

    @Transactional
    public AppointmentResponse rescheduleAppointment(
            Long appointmentId,
            RescheduleRequest request) {

        requireActiveAccount();


        // Validate reschedule request

        ValidationUtils.requireNonNull(
                request,
                "Reschedule request");

        ValidationUtils.requirePositiveId(
                request.getNewAvailabilityId(),
                "New availability ID");


        // Lock appointment

        Appointment appointment =
                lockAppointment(appointmentId);


        // Validate patient or guardian access

        authorizationService
                .requirePatientOrGuardianAccess(
                        appointment.getPatientId(),
                        PatientAccessPermission.APPOINTMENT_MANAGE);


        // Validate active appointment
        // and consultation existence

        requireActiveAppointment(appointment);


        // Retrieve old and new availability IDs

        Long oldAvailabilityId =
                appointment.getAvailability()
                        .getAvailabilityId();

        Long newAvailabilityId =
                request.getNewAvailabilityId();


        // Idempotent same-slot request

        if (Objects.equals(
                oldAvailabilityId,
                newAvailabilityId)) {

            return toResponse(appointment);
        }


        // Lock both availability rows
        // in ascending ID order

        Long firstId = Math.min(
                oldAvailabilityId,
                newAvailabilityId);

        Long secondId = Math.max(
                oldAvailabilityId,
                newAvailabilityId);

        DoctorAvailability firstSlot =
                lockAvailability(firstId);

        DoctorAvailability secondSlot =
                lockAvailability(secondId);


        // Resolve old availability

        DoctorAvailability oldAvailability =
                Objects.equals(
                        firstId,
                        oldAvailabilityId)
                    ? firstSlot
                    : secondSlot;


        // Resolve new availability

        DoctorAvailability newAvailability =
                Objects.equals(
                        firstId,
                        newAvailabilityId)
                    ? firstSlot
                    : secondSlot;


        // Validate both slots

        requireFutureBookedSlot(oldAvailability);

        requireBookableSlot(newAvailability);


        // Require same doctor

        if (!Objects.equals(
                oldAvailability.getDoctor().getDoctorId(),
                newAvailability.getDoctor().getDoctorId())) {

            throw new ConflictException(
                    "Rescheduling must use the same doctor");
        }


        // Require same consultation mode

        if (oldAvailability.getConsultationMode()
                != newAvailability.getConsultationMode()) {

            throw new ConflictException(
                    "Rescheduling must preserve consultation mode");
        }


        // Prevent rescheduling during pending payment

        if (!paymentRepository
                .findByAppointment_AppointmentIdAndStatusIn(
                        appointment.getAppointmentId(),
                        List.of(PaymentStatus.PENDING))
                .isEmpty()) {

            throw new ConflictException(
                    "Pending payment must be resolved before rescheduling");
        }


        // Reserve new availability

        newAvailability.setStatus(
                AvailabilityStatus.BOOKED);

        availabilityRepository.saveAndFlush(
                newAvailability);


        // Update appointment

        appointment.setAvailability(
                newAvailability);

        appointment.setStatus(
                AppointmentStatus.REQUESTED);

        appointmentRepository.saveAndFlush(
                appointment);


        // Release old availability

        oldAvailability.setStatus(
                AvailabilityStatus.AVAILABLE);

        availabilityRepository.saveAndFlush(
                oldAvailability);


        // Original booking price remains unchanged


        // Record audit event

        recordAudit(
                appointment,
                "APPOINTMENT_RESCHEDULED");

        appointmentNotificationService.appointmentRescheduled(appointment);


        return toResponse(appointment);
    }


    // ==========================================
    // 7. RESOLVE AUTHORIZED PATIENT ID
    // ==========================================

    private Long resolvePatientId(
            Long requestedPatientId,
            PatientAccessPermission permission) {

        currentUserService.requireAnyRole(
                UserRole.PATIENT,
                UserRole.GUARDIAN);

        Long patientId = requestedPatientId;


        // Resolve patient identity automatically

        if (patientId == null) {

            if (!currentUserService.hasRole(
                    UserRole.PATIENT)) {

                throw new BadRequestException(
                        "Patient ID is required for guardian access");
            }

            patientId =
                    identityGateway
                        .findPatientIdByUserId(
                            currentUserService
                                .getCurrentUserId())
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                "Patient profile not found"));
        }


        // Validate patient ID

        ValidationUtils.requirePositiveId(
                patientId,
                "Patient ID");


        // Validate patient or guardian permissions

        authorizationService
                .requirePatientOrGuardianAccess(
                        patientId,
                        permission);


        // Verify patient existence

        if (!identityGateway.patientExists(
                patientId)) {

            throw new ResourceNotFoundException(
                    "Patient profile not found");
        }

        return patientId;
    }


    // ==========================================
    // 8. APPOINTMENT ACCESS VALIDATION
    // ==========================================

    private void requireAppointmentAccess(
            Appointment appointment,
            PatientAccessPermission permission) {


        // Assigned doctor access

        if (currentUserService.hasRole(
                    UserRole.DOCTOR)

                && Objects.equals(
                    currentUserService.getCurrentUserId(),
                    appointment.getAvailability()
                        .getDoctor().getUserId())) {

            authorizationService
                    .requireDoctorPatientAccess(
                            appointment,
                            permission);

            requireDoctorApproval(
                    appointment.getAvailability()
                            .getDoctor());

            return;
        }


        // Patient or guardian access

        authorizationService
                .requirePatientOrGuardianAccess(
                        appointment.getPatientId(),
                        permission);
    }


    // ==========================================
    // 9. LOCK APPOINTMENT
    // ==========================================

    private Appointment lockAppointment(
            Long appointmentId) {

        ValidationUtils.requirePositiveId(
                appointmentId,
                "Appointment ID");

        return appointmentRepository
                .findByIdForUpdate(appointmentId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Appointment not found"));
    }


    // ==========================================
    // 10. LOCK AVAILABILITY
    // ==========================================

    private DoctorAvailability lockAvailability(
            Long availabilityId) {

        return availabilityRepository
                .findByIdForUpdate(availabilityId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Availability not found"));
    }


    // ==========================================
    // 11. VALIDATE BOOKABLE SLOT
    // ==========================================

    private void requireBookableSlot(
            DoctorAvailability availability) {


        // Verify doctor approval

        requireDoctorApproval(
                availability.getDoctor());


        // Verify doctor account status

        if (!identityGateway.isUserActive(
                availability.getDoctor().getUserId())) {

            throw new ConflictException(
                    "Doctor account is not active");
        }


        // Verify availability status

        if (availability.getStatus()
                != AvailabilityStatus.AVAILABLE) {

            throw new ConflictException(
                    "Selected availability is not available");
        }


        // Verify future availability

        if (!availability.getStartTime()
                .isAfter(DateTimeUtils.nowUtc())) {

            throw new ConflictException(
                    "Selected availability is in the past");
        }


        // Prevent duplicate active booking

        if (appointmentRepository
                .existsByAvailability_AvailabilityIdAndStatusIn(
                        availability.getAvailabilityId(),
                        ACTIVE_STATUSES)) {

            throw new ConflictException(
                    "Selected availability is already booked");
        }
    }


    // ==========================================
    // 12. VALIDATE RESERVED SLOT
    // ==========================================

    private void requireFutureBookedSlot(
            DoctorAvailability availability) {

        if (availability.getStatus()
                != AvailabilityStatus.BOOKED) {

            throw new ConflictException(
                    "Appointment availability is not reserved");
        }

        if (!availability.getStartTime()
                .isAfter(DateTimeUtils.nowUtc())) {

            throw new ConflictException(
                    "Appointment has already started or passed");
        }
    }


    // ==========================================
    // 13. VALIDATE ACTIVE APPOINTMENT
    // UPDATED FOR CONSULTATION INTEGRATION
    // ==========================================

    private void requireActiveAppointment(
            Appointment appointment) {


        // Verify active appointment status

        if (!ACTIVE_STATUSES.contains(
                appointment.getStatus())) {

            throw new ConflictException(
                    "Appointment is not in an active state");
        }


        // Prevent cancellation or rescheduling
        // after a consultation has been created

        if (consultationRepository
                .existsByAppointment_AppointmentId(
                        appointment.getAppointmentId())) {

            throw new ConflictException(
                    "Appointment cannot be modified after consultation starts");
        }
    }


    // ==========================================
    // 14. VALIDATE DOCTOR APPROVAL
    // ==========================================

    private void requireDoctorApproval(
            DoctorProfile doctor) {

        if (doctor.getVerificationStatus()
                != VerificationStatus.APPROVED

                || !verificationGateway.isDoctorApproved(
                        doctor.getDoctorId())) {

            throw new ForbiddenException(
                    "Approved doctor profile is required");
        }
    }


    // ==========================================
    // 15. VALIDATE ACTIVE USER ACCOUNT
    // ==========================================

    private void requireActiveAccount() {

        Long userId =
                currentUserService.getCurrentUserId();

        if (!identityGateway.isUserActive(
                userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }
    }


    // ==========================================
    // 16. VALIDATE APPOINTMENT PAYMENT
    // ==========================================

    private void requirePaymentCompleted(
            Appointment appointment) {


        // Free consultations require no payment

        if (appointment.getPriceAtBooking()
                .compareTo(BigDecimal.ZERO) == 0) {

            return;
        }


        // Validate successful payment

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


        // Reject incomplete payment

        if (!validPayment) {

            throw new ConflictException(
                    "Successful appointment payment is required");
        }
    }


    // ==========================================
    // 17. CHECK UNRESOLVED PAYMENTS
    // ==========================================

    private void requireNoUnresolvedPayment(
            Appointment appointment) {

        if (!paymentRepository
                .findByAppointment_AppointmentIdAndStatusIn(
                        appointment.getAppointmentId(),
                        List.of(
                            PaymentStatus.PENDING,
                            PaymentStatus.SUCCESS))
                .isEmpty()) {

            throw new ConflictException(
                    "Payment must be reconciled before cancellation");
        }
    }


    // ==========================================
    // 18. RECORD AUDIT EVENT
    // ==========================================

    private void recordAudit(
            Appointment appointment,
            String action) {

        auditGateway.record(
                currentUserService.getCurrentUserId(),
                appointment.getPatientId(),
                "APPOINTMENT",
                appointment.getAppointmentId(),
                action,
                AuditGateway.Outcome.SUCCESS,
                null);
    }


    // ==========================================
    // 19. ENTITY TO DTO MAPPING
    // ==========================================

    private AppointmentResponse toResponse(
            Appointment appointment) {

        DoctorAvailability availability =
                appointment.getAvailability();

        DoctorProfile doctor =
                availability.getDoctor();

        return new AppointmentResponse(

                appointment.getAppointmentId(),

                appointment.getPatientId(),

                doctor.getDoctorId(),

                availability.getAvailabilityId(),

                doctor.getSpecialization(),

                availability.getStartTime(),

                availability.getEndTime(),

                availability.getConsultationMode(),

                appointment.getReason(),

                appointment.getPriceAtBooking(),

                appointment.getStatus(),

                appointment.getVersion(),

                appointment.getCreatedAt(),

                appointment.getUpdatedAt());
    }

}
