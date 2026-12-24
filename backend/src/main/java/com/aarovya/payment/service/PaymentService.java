
package com.aarovya.payment.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.appointment.enums.AppointmentStatus;

import com.aarovya.lab.entity.LabBooking;
import com.aarovya.lab.enums.LabBookingStatus;

import com.aarovya.payment.dto.PaymentIntentRequest;
import com.aarovya.payment.dto.PaymentResponse;
import com.aarovya.payment.entity.Payment;
import com.aarovya.payment.enums.BookingType;
import com.aarovya.payment.enums.PaymentStatus;
import com.aarovya.payment.repository.PaymentRepository;

import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.AuditGateway;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.security.UserRole;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
@Transactional(readOnly = true)
public class PaymentService {


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final PaymentRepository paymentRepository;

    private final CurrentUserService currentUserService;

    private final AuthorizationService authorizationService;

    private final IdentityGateway identityGateway;

    private final AuditGateway auditGateway;

    private final EntityManager entityManager;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public PaymentService(
            PaymentRepository paymentRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            AuditGateway auditGateway,
            EntityManager entityManager) {

        this.paymentRepository = paymentRepository;

        this.currentUserService = currentUserService;

        this.authorizationService = authorizationService;

        this.identityGateway = identityGateway;

        this.auditGateway = auditGateway;

        this.entityManager = entityManager;
    }


    // ==========================================
    // 3. RESERVE PAYMENT INTENT
    // ==========================================

    @Transactional
    public PaymentResponse reservePayment(
            PaymentIntentRequest request,
            String idempotencyKey) {

        Long payerId = requireActivePayer();

        ValidationUtils.requireNonNull(
                request,
                "Payment intent request");

        BookingType bookingType =
                ValidationUtils.requireNonNull(
                        request.getBookingType(),
                        "Booking type");

        Long bookingId = request.getBookingId();

        ValidationUtils.requirePositiveId(
                bookingId,
                "Booking ID");

        String validKey =
                ValidationUtils.normalizeRequiredText(
                        idempotencyKey,
                        200,
                        "Idempotency key");


        // ======================================
        // APPOINTMENT PAYMENT
        // ======================================

        if (bookingType == BookingType.APPOINTMENT) {

            return reserveAppointmentPayment(
                    payerId,
                    bookingId,
                    validKey);
        }


        // ======================================
        // LABORATORY PAYMENT
        // ======================================

        if (bookingType == BookingType.LAB_BOOKING) {

            return reserveLabBookingPayment(
                    payerId,
                    bookingId,
                    validKey);
        }

        throw new BadRequestException(
                "Unsupported booking type");
    }


    // ==========================================
    // 4. APPOINTMENT PAYMENT
    // ==========================================

    private PaymentResponse reserveAppointmentPayment(
            Long payerId,
            Long appointmentId,
            String idempotencyKey) {

        Appointment appointment =
                entityManager.find(
                        Appointment.class,
                        appointmentId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (appointment == null) {

            throw new ResourceNotFoundException(
                    "Appointment not found");
        }

        Long patientId =
                appointment.getPatientId();

        requirePatientPaymentAccess(patientId);


        // Check existing idempotent request

        Payment existingPayment =
                findExistingPayment(
                        payerId,
                        BookingType.APPOINTMENT,
                        appointmentId,
                        idempotencyKey);

        if (existingPayment != null) {

            return toResponse(existingPayment);
        }


        // Validate appointment status

        if (appointment.getStatus()
                != AppointmentStatus.REQUESTED) {

            throw new ConflictException(
                    "Appointment is not awaiting payment");
        }


        // Prevent payments for expired appointments

        OffsetDateTime startTime =
                appointment.getAvailability()
                        .getStartTime();

        if (!startTime.isAfter(
                DateTimeUtils.nowUtc())) {

            throw new ConflictException(
                    "Appointment time has expired");
        }


        // Use server-side price snapshot

        BigDecimal amount =
                appointment.getPriceAtBooking();

        validatePaymentAmount(amount);


        // Prevent duplicate active payments

        requireNoActivePayment(
                BookingType.APPOINTMENT,
                appointmentId);


        // Create payment

        Payment payment = new Payment(
                payerId,
                appointment,
                null,
                amount,
                idempotencyKey);

        return saveReservedPayment(
                payment,
                patientId);
    }


    // ==========================================
    // 5. LAB BOOKING PAYMENT
    // ==========================================

    private PaymentResponse reserveLabBookingPayment(
            Long payerId,
            Long bookingId,
            String idempotencyKey) {

        LabBooking booking =
                entityManager.find(
                        LabBooking.class,
                        bookingId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (booking == null) {

            throw new ResourceNotFoundException(
                    "Laboratory booking not found");
        }

        Long patientId =
                booking.getPatientId();

        requirePatientPaymentAccess(patientId);


        // Check existing idempotent request

        Payment existingPayment =
                findExistingPayment(
                        payerId,
                        BookingType.LAB_BOOKING,
                        bookingId,
                        idempotencyKey);

        if (existingPayment != null) {

            return toResponse(existingPayment);
        }


        // Validate laboratory booking status

        if (booking.getStatus()
                != LabBookingStatus.BOOKED) {

            throw new ConflictException(
                    "Laboratory booking is not payable");
        }


        // Prevent payment for expired booking

        if (!booking.getBookingTime().isAfter(
                DateTimeUtils.nowUtc())) {

            throw new ConflictException(
                    "Laboratory booking time has expired");
        }


        // Use server-side price snapshot

        BigDecimal amount =
                booking.getPriceAtBooking();

        validatePaymentAmount(amount);


        // Prevent duplicate active payments

        requireNoActivePayment(
                BookingType.LAB_BOOKING,
                bookingId);


        // Create payment

        Payment payment = new Payment(
                payerId,
                null,
                booking,
                amount,
                idempotencyKey);

        return saveReservedPayment(
                payment,
                patientId);
    }


    // ==========================================
    // 6. SAVE RESERVED PAYMENT
    // ==========================================

    private PaymentResponse saveReservedPayment(
            Payment payment,
            Long patientId) {

        payment.setStatus(
                PaymentStatus.PENDING);

        payment.setCurrency("INR");

        payment.setCreatedAt(
                DateTimeUtils.nowUtc());

        Payment savedPayment =
                paymentRepository.saveAndFlush(
                        payment);


        // Record payment reservation audit

        auditGateway.record(
                savedPayment.getPayerId(),
                patientId,
                "PAYMENT",
                savedPayment.getPaymentId(),
                "PAYMENT_RESERVED",
                AuditGateway.Outcome.SUCCESS,
                null);

        return toResponse(savedPayment);
    }


    // ==========================================
    // 7. GET PAYMENT BY ID
    // ==========================================

    public PaymentResponse getPaymentById(
            Long paymentId) {

        Long currentUserId =
                requireActivePayer();

        ValidationUtils.requirePositiveId(
                paymentId,
                "Payment ID");

        Payment payment =
                paymentRepository.findById(
                        paymentId)

                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Payment not found"));


        // Only actual payer may access payment

        if (!Objects.equals(
                payment.getPayerId(),
                currentUserId)) {

            throw new ResourceNotFoundException(
                    "Payment not found");
        }


        // Recheck current patient access

        Long patientId =
                resolvePatientId(payment);

        requirePatientPaymentAccess(patientId);

        return toResponse(payment);
    }


    // ==========================================
    // 8. IDEMPOTENCY VALIDATION
    // ==========================================

    private Payment findExistingPayment(
            Long payerId,
            BookingType bookingType,
            Long bookingId,
            String idempotencyKey) {

        Payment existingPayment =
                paymentRepository
                    .findByIdempotencyKey(
                            idempotencyKey)
                    .orElse(null);

        if (existingPayment == null) {

            return null;
        }


        // Verify payer

        if (!Objects.equals(
                existingPayment.getPayerId(),
                payerId)) {

            throw new ConflictException(
                    "Idempotency key is already in use");
        }


        // Verify booking type

        if (resolveBookingType(existingPayment)
                != bookingType) {

            throw new ConflictException(
                    "Idempotency key belongs to another request");
        }


        // Verify booking ID

        if (!Objects.equals(
                resolveBookingId(existingPayment),
                bookingId)) {

            throw new ConflictException(
                    "Idempotency key belongs to another request");
        }


        // Return existing payment

        return existingPayment;
    }


    // ==========================================
    // 9. PREVENT DUPLICATE ACTIVE PAYMENTS
    // ==========================================

    private void requireNoActivePayment(
            BookingType bookingType,
            Long bookingId) {

        String jpql;

        if (bookingType == BookingType.APPOINTMENT) {

            jpql = """
                SELECT COUNT(p)
                FROM Payment p
                WHERE p.appointment.appointmentId = :bookingId
                AND p.status IN (:pending, :success)
                """;

        } else {

            jpql = """
                SELECT COUNT(p)
                FROM Payment p
                WHERE p.labBooking.bookingId = :bookingId
                AND p.status IN (:pending, :success)
                """;
        }

        Long count =
                entityManager.createQuery(
                        jpql,
                        Long.class)

                    .setParameter(
                            "bookingId",
                            bookingId)

                    .setParameter(
                            "pending",
                            PaymentStatus.PENDING)

                    .setParameter(
                            "success",
                            PaymentStatus.SUCCESS)

                    .getSingleResult();

        if (count > 0) {

            throw new ConflictException(
                    "An active payment already exists for this booking");
        }
    }


    // ==========================================
    // 10. VALIDATE PAYMENT AMOUNT
    // ==========================================

    private void validatePaymentAmount(
            BigDecimal amount) {

        ValidationUtils.requireValidMoney(
                amount,
                "Payment amount");

        if (amount.signum() <= 0) {

            throw new BadRequestException(
                    "Payment is not required for a free booking");
        }
    }


    // ==========================================
    // 11. VERIFY ACTIVE PAYER
    // ==========================================

    private Long requireActivePayer() {

        Long userId =
                currentUserService.getCurrentUserId();

        currentUserService.requireAnyRole(
                UserRole.PATIENT,
                UserRole.GUARDIAN);

        if (!identityGateway.isUserActive(
                userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }

        return userId;
    }


    // ==========================================
    // 12. PATIENT PAYMENT AUTHORIZATION
    // ==========================================

    private void requirePatientPaymentAccess(
            Long patientId) {

        authorizationService
                .requirePatientOrGuardianAccess(
                        patientId,
                        PatientAccessPermission.PAYMENT_INITIATE);

        if (!identityGateway.patientExists(
                patientId)) {

            throw new ResourceNotFoundException(
                    "Patient not found");
        }
    }


    // ==========================================
    // 13. RESOLVE PATIENT ID
    // ==========================================

    private Long resolvePatientId(
            Payment payment) {

        if (payment.getAppointment() != null) {

            return payment.getAppointment()
                    .getPatientId();
        }

        if (payment.getLabBooking() != null) {

            return payment.getLabBooking()
                    .getPatientId();
        }

        throw new ConflictException(
                "Payment booking reference is invalid");
    }


    // ==========================================
    // 14. RESOLVE BOOKING TYPE
    // ==========================================

    private BookingType resolveBookingType(
            Payment payment) {

        if (payment.getAppointment() != null) {

            return BookingType.APPOINTMENT;
        }

        if (payment.getLabBooking() != null) {

            return BookingType.LAB_BOOKING;
        }

        throw new ConflictException(
                "Payment booking reference is invalid");
    }


    // ==========================================
    // 15. RESOLVE BOOKING ID
    // ==========================================

    private Long resolveBookingId(
            Payment payment) {

        if (payment.getAppointment() != null) {

            return payment.getAppointment()
                    .getAppointmentId();
        }

        if (payment.getLabBooking() != null) {

            return payment.getLabBooking()
                    .getBookingId();
        }

        throw new ConflictException(
                "Payment booking reference is invalid");
    }


    // ==========================================
    // 16. ENTITY TO RESPONSE DTO
    // ==========================================

    private PaymentResponse toResponse(
            Payment payment) {

        return new PaymentResponse(

                payment.getPaymentId(),

                payment.getPayerId(),

                resolveBookingType(payment),

                resolveBookingId(payment),

                payment.getAmount(),

                payment.getCurrency(),

                payment.getProviderReference(),

                payment.getStatus(),

                payment.getCreatedAt(),

                payment.getUpdatedAt()
        );
    }

}
