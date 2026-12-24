
package com.aarovya.payment.service;

import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.appointment.enums.AppointmentStatus;

import com.aarovya.lab.entity.LabBooking;
import com.aarovya.lab.enums.LabBookingStatus;

import com.aarovya.payment.dto.PaymentIntentResponse;
import com.aarovya.payment.entity.Payment;
import com.aarovya.payment.enums.BookingType;
import com.aarovya.payment.enums.PaymentStatus;
import com.aarovya.payment.gateway.PaymentGateway;
import com.aarovya.payment.repository.PaymentRepository;

import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;

import com.aarovya.security.AuthorizationService;
import com.aarovya.security.CurrentUserService;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.security.UserRole;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
public class PaymentOrderPersistenceService {


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final PaymentRepository paymentRepository;

    private final CurrentUserService currentUserService;

    private final AuthorizationService authorizationService;

    private final IdentityGateway identityGateway;

    private final EntityManager entityManager;


    // ==========================================
    // 2. CONSTRUCTOR
    // ==========================================

    public PaymentOrderPersistenceService(

            PaymentRepository paymentRepository,

            CurrentUserService currentUserService,

            AuthorizationService authorizationService,

            IdentityGateway identityGateway,

            EntityManager entityManager) {

        this.paymentRepository = paymentRepository;

        this.currentUserService = currentUserService;

        this.authorizationService = authorizationService;

        this.identityGateway = identityGateway;

        this.entityManager = entityManager;
    }


    // ==========================================
    // 3. SAVE PROVIDER CHECKOUT ORDER
    // ==========================================

    @Transactional
    public PaymentIntentResponse saveProviderOrder(

            Long paymentId,

            String provider,

            PaymentGateway.CheckoutOrder order) {


        ValidationUtils.requirePositiveId(
                paymentId,
                "Payment ID");

        ValidationUtils.requireNonNull(
                order,
                "Checkout order");


        String validProvider =
                ValidationUtils.normalizeRequiredText(
                        provider,
                        50,
                        "Payment provider");


        // This implementation supports MOCK only

        if (!"MOCK".equals(validProvider)) {

            throw new ConflictException(
                    "Unsupported payment provider");
        }


        String orderId =
                ValidationUtils.normalizeRequiredText(
                        order.providerOrderId(),
                        200,
                        "Provider order ID");


        String checkoutKey =
                ValidationUtils.normalizeRequiredText(
                        order.checkoutKey(),
                        200,
                        "Checkout key");


        if (!orderId.startsWith("mock_order_")
                || !"mock_checkout".equals(checkoutKey)) {

            throw new ConflictException(
                    "Invalid mock checkout order");
        }


        Long userId =
                currentUserService.getCurrentUserId();


        currentUserService.requireAnyRole(
                UserRole.PATIENT,
                UserRole.GUARDIAN);


        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }


        // Read booking reference before locking

        Payment reference =
                paymentRepository.findById(paymentId)

                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Payment not found"));


        if (!Objects.equals(
                reference.getPayerId(),
                userId)) {

            throw new ResourceNotFoundException(
                    "Payment not found");
        }


        BookingType bookingType;

        Long bookingId;

        Long patientId;


        // ======================================
        // LOCK ASSOCIATED APPOINTMENT
        // ======================================

        if (reference.getAppointment() != null) {

            bookingType = BookingType.APPOINTMENT;

            bookingId = reference.getAppointment()
                    .getAppointmentId();


            Appointment appointment =
                    entityManager.find(

                            Appointment.class,

                            bookingId,

                            LockModeType.PESSIMISTIC_WRITE
                    );


            if (appointment == null) {

                throw new ResourceNotFoundException(
                        "Appointment not found");
            }


            entityManager.refresh(
                    appointment,
                    LockModeType.PESSIMISTIC_WRITE);


            if (appointment.getStatus()
                    != AppointmentStatus.REQUESTED) {

                throw new ConflictException(
                        "Appointment is not awaiting payment");
            }


            if (!appointment.getAvailability()
                    .getStartTime()
                    .isAfter(DateTimeUtils.nowUtc())) {

                throw new ConflictException(
                        "Appointment has expired");
            }


            patientId = appointment.getPatientId();


        // ======================================
        // LOCK ASSOCIATED LAB BOOKING
        // ======================================

        } else if (reference.getLabBooking() != null) {

            bookingType = BookingType.LAB_BOOKING;

            bookingId = reference.getLabBooking()
                    .getBookingId();


            LabBooking booking =
                    entityManager.find(

                            LabBooking.class,

                            bookingId,

                            LockModeType.PESSIMISTIC_WRITE
                    );


            if (booking == null) {

                throw new ResourceNotFoundException(
                        "Laboratory booking not found");
            }


            entityManager.refresh(
                    booking,
                    LockModeType.PESSIMISTIC_WRITE);


            if (booking.getStatus()
                    != LabBookingStatus.BOOKED) {

                throw new ConflictException(
                        "Laboratory booking is not payable");
            }


            if (!booking.getBookingTime()
                    .isAfter(DateTimeUtils.nowUtc())) {

                throw new ConflictException(
                        "Laboratory booking has expired");
            }


            patientId = booking.getPatientId();


        } else {

            throw new ConflictException(
                    "Invalid payment booking reference");
        }


        // ======================================
        // VERIFY PATIENT ACCESS
        // ======================================

        authorizationService
                .requirePatientOrGuardianAccess(

                        patientId,

                        PatientAccessPermission
                                .PAYMENT_INITIATE
                );


        if (!identityGateway.patientExists(patientId)) {

            throw new ResourceNotFoundException(
                    "Patient not found");
        }


        // ======================================
        // LOCK PAYMENT AFTER BOOKING
        // ======================================

        Payment payment =
                entityManager.find(

                        Payment.class,

                        paymentId,

                        LockModeType.PESSIMISTIC_WRITE
                );


        if (payment == null) {

            throw new ResourceNotFoundException(
                    "Payment not found");
        }


        entityManager.refresh(
                payment,
                LockModeType.PESSIMISTIC_WRITE);


        if (!Objects.equals(
                payment.getPayerId(),
                userId)) {

            throw new ResourceNotFoundException(
                    "Payment not found");
        }


        if (payment.getStatus()
                != PaymentStatus.PENDING) {

            throw new ConflictException(
                    "Payment is no longer pending");
        }


        // ======================================
        // VERIFY EXACT PAYMENT AMOUNT
        // ======================================

        long expectedAmount =
                payment.getAmount()
                       .movePointRight(2)
                       .longValueExact();


        if (expectedAmount
                != order.amountInMinorUnits()) {

            throw new ConflictException(
                    "Provider order amount mismatch");
        }


        if (!payment.getCurrency()
                .equals(order.currency())) {

            throw new ConflictException(
                    "Provider order currency mismatch");
        }


        // ======================================
        // PREVENT PROVIDER REPLACEMENT
        // ======================================

        if (payment.getProvider() != null

                && !payment.getProvider()
                        .equals(validProvider)) {

            throw new ConflictException(
                    "Payment provider cannot be changed");
        }


        // ======================================
        // HANDLE IDEMPOTENT ORDER RETRIES
        // ======================================

        if (payment.getProviderOrderId() != null) {

            if (!payment.getProviderOrderId()
                    .equals(orderId)) {

                throw new ConflictException(
                        "Payment already has another order");
            }

        } else {

            payment.setProvider(validProvider);

            payment.setProviderOrderId(orderId);

            paymentRepository.saveAndFlush(payment);
        }


        // ======================================
        // RETURN CHECKOUT RESPONSE
        // ======================================

        return new PaymentIntentResponse(

                payment.getPaymentId(),

                bookingType,

                bookingId,

                payment.getAmount(),

                payment.getCurrency(),

                payment.getStatus(),

                payment.getProvider(),

                payment.getProviderOrderId(),

                checkoutKey,

                expectedAmount,

                payment.getCreatedAt()
        );
    }

}
