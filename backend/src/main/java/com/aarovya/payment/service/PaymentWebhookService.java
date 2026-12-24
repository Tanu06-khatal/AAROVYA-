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

import com.aarovya.payment.entity.Payment;
import com.aarovya.payment.entity.PaymentEvent;

import com.aarovya.payment.enums.PaymentStatus;
import com.aarovya.payment.enums.PaymentEventStatus;

import com.aarovya.payment.gateway.PaymentGateway;
import com.aarovya.notification.service.PaymentNotificationService;

import com.aarovya.payment.repository.PaymentRepository;
import com.aarovya.payment.repository.PaymentEventRepository;

import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ResourceNotFoundException;
import com.aarovya.clinical.exception.ServiceUnavailableException;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
public class PaymentWebhookService {


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final PaymentGateway paymentGateway;

    private final PaymentRepository paymentRepository;

    private final PaymentEventRepository
            paymentEventRepository;

    private final EntityManager entityManager;

    private final PaymentNotificationService paymentNotificationService;


    // ==========================================
    // 2. CONSTRUCTOR
    // ==========================================

    public PaymentWebhookService(

            PaymentGateway paymentGateway,

            PaymentRepository paymentRepository,

            PaymentEventRepository
                    paymentEventRepository,

            EntityManager entityManager,

            PaymentNotificationService paymentNotificationService) {

        this.paymentGateway = paymentGateway;

        this.paymentRepository = paymentRepository;

        this.paymentEventRepository =
                paymentEventRepository;

        this.entityManager = entityManager;

        this.paymentNotificationService = paymentNotificationService;
    }


    // ==========================================
    // 3. PROCESS VERIFIED WEBHOOK
    // ==========================================

    @Transactional
    public WebhookResult processWebhook(

            String provider,

            String rawBody,

            String signature) {


        // Verify configured provider

        String configuredProvider =
                paymentGateway.getProviderName();

        if (!"MOCK".equals(configuredProvider)) {

            throw new ServiceUnavailableException(
                    "Mock payment gateway is not enabled");
        }


        if (!"MOCK".equalsIgnoreCase(provider)) {

            throw new BadRequestException(
                    "Unsupported payment provider");
        }


        // Verify signature before processing

        PaymentGateway.VerifiedPaymentEvent verified =
                paymentGateway.verifyWebhook(
                        rawBody,
                        signature);


        ValidationUtils.requireNonNull(
                verified,
                "Verified payment event");


        // Find payment using provider order ID

        Payment reference =
                paymentRepository
                    .findByProviderAndProviderOrderId(

                        configuredProvider,

                        verified.providerOrderId()
                    )

                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Payment order not found"));


        // Lock booking before locking payment

        lockAssociatedBooking(reference);


        // Lock and refresh payment

        Payment payment =
                entityManager.find(

                        Payment.class,

                        reference.getPaymentId(),

                        LockModeType.PESSIMISTIC_WRITE
                );


        if (payment == null) {

            throw new ResourceNotFoundException(
                    "Payment not found");
        }


        entityManager.refresh(
                payment,
                LockModeType.PESSIMISTIC_WRITE);


        // Validate provider and order

        validateProviderOrder(
                payment,
                configuredProvider,
                verified);


        // Convert paise into rupees

        BigDecimal eventAmount =
                BigDecimal.valueOf(
                        verified.amountInMinorUnits(),
                        2);


        // Check duplicate event after acquiring locks

        PaymentEvent existingEvent =
                paymentEventRepository
                    .findByProviderAndProviderEventId(

                        configuredProvider,

                        verified.eventId()
                    )

                    .orElse(null);


        if (existingEvent != null) {

            validateDuplicateEvent(

                    existingEvent,

                    payment,

                    verified,

                    eventAmount
            );


            return new WebhookResult(

                    payment.getPaymentId(),

                    existingEvent.getProviderEventId(),

                    payment.getStatus(),

                    existingEvent.getProcessingStatus(),

                    true
            );
        }


        // Create new payment event

        PaymentEvent event = new PaymentEvent(

                payment,

                configuredProvider,

                verified.eventId(),

                verified.status().name(),

                verified.providerOrderId(),

                verified.providerPaymentId(),

                eventAmount,

                verified.currency()
        );


        event.setReceivedAt(
                DateTimeUtils.nowUtc());


        // Validate event amount and currency

        if (payment.getAmount()
                .compareTo(eventAmount) != 0) {

            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.FAILED,

                    "AMOUNT_MISMATCH"
            );
        }


        if (!Objects.equals(
                payment.getCurrency(),
                verified.currency())) {

            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.FAILED,

                    "CURRENCY_MISMATCH"
            );
        }


        // Process normalized event status

        return switch (verified.status()) {

            case SUCCESS ->
                processSuccessfulPayment(
                        payment,
                        event,
                        verified);

            case FAILED ->
                processFailedPayment(
                        payment,
                        event);

            case REFUNDED ->
                finishEvent(

                        event,

                        payment,

                        PaymentEventStatus.FAILED,

                        "REFUND_PROCESSING_NOT_ENABLED"
                );

            case IGNORED ->
                finishEvent(

                        event,

                        payment,

                        PaymentEventStatus.IGNORED,

                        null
                );
        };
    }


    // ==========================================
    // 4. PROCESS SUCCESSFUL PAYMENT
    // ==========================================

    private WebhookResult processSuccessfulPayment(

            Payment payment,

            PaymentEvent event,

            PaymentGateway.VerifiedPaymentEvent verified) {


        String providerPaymentId =
                ValidationUtils.normalizeRequiredText(

                        verified.providerPaymentId(),

                        200,

                        "Provider payment ID"
                );


        // Already successful payment

        if (payment.getStatus()
                == PaymentStatus.SUCCESS) {

            if (Objects.equals(

                    payment.getProviderReference(),

                    providerPaymentId)) {

                return finishEvent(

                        event,

                        payment,

                        PaymentEventStatus.IGNORED,

                        null
                );
            }


            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.FAILED,

                    "PAYMENT_REFERENCE_MISMATCH"
            );
        }


        // Only pending payments can become successful

        if (payment.getStatus()
                != PaymentStatus.PENDING) {

            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.FAILED,

                    "INVALID_PAYMENT_TRANSITION"
            );
        }


        // Validate booking before accepting payment

        if (!isBookingPayable(payment)) {

            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.FAILED,

                    "BOOKING_NOT_PAYABLE"
            );
        }


        // Prevent provider reference replacement

        if (payment.getProviderReference() != null

                && !payment.getProviderReference()
                        .equals(providerPaymentId)) {

            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.FAILED,

                    "PAYMENT_REFERENCE_MISMATCH"
            );
        }


        // Prevent provider payment ID reuse

        Payment existingReference =
                paymentRepository
                    .findByProviderReference(
                            providerPaymentId)
                    .orElse(null);


        if (existingReference != null

                && !Objects.equals(

                        existingReference.getPaymentId(),

                        payment.getPaymentId())) {

            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.FAILED,

                    "DUPLICATE_PROVIDER_PAYMENT_ID"
            );
        }


        // Update payment status

        payment.setProviderReference(
                providerPaymentId);

        payment.setStatus(
                PaymentStatus.SUCCESS);

        paymentRepository.saveAndFlush(payment);


        // Save processed event in same transaction

        WebhookResult result = finishEvent(

                event,

                payment,

                PaymentEventStatus.PROCESSED,

                null
        );

        paymentNotificationService.paymentSuccessful(payment.getPayerId());

        return result;

    }


    // ==========================================
    // 5. PROCESS FAILED PAYMENT
    // ==========================================

    private WebhookResult processFailedPayment(

            Payment payment,

            PaymentEvent event) {


        // Never overwrite successful payment

        if (payment.getStatus()
                != PaymentStatus.PENDING) {

            return finishEvent(

                    event,

                    payment,

                    PaymentEventStatus.IGNORED,

                    null
            );
        }


        // MOCK failure represents terminal failure

        payment.setStatus(
                PaymentStatus.FAILED);

        paymentRepository.saveAndFlush(payment);


        WebhookResult result = finishEvent(

                event,

                payment,

                PaymentEventStatus.PROCESSED,

                null
        );

        paymentNotificationService.paymentFailed(payment.getPayerId());

        return result;

    }


    // ==========================================
    // 6. LOCK ASSOCIATED BOOKING
    // ==========================================

    private void lockAssociatedBooking(
            Payment payment) {


        if (payment.getAppointment() != null) {

            Long appointmentId =
                    payment.getAppointment()
                           .getAppointmentId();


            Appointment appointment =
                    entityManager.find(

                            Appointment.class,

                            appointmentId,

                            LockModeType.PESSIMISTIC_WRITE
                    );


            if (appointment == null) {

                throw new ResourceNotFoundException(
                        "Appointment not found");
            }


            entityManager.refresh(

                    appointment,

                    LockModeType.PESSIMISTIC_WRITE
            );

            return;
        }


        if (payment.getLabBooking() != null) {

            Long bookingId =
                    payment.getLabBooking()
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

                    LockModeType.PESSIMISTIC_WRITE
            );

            return;
        }


        throw new ConflictException(
                "Invalid payment booking reference");
    }


    // ==========================================
    // 7. VALIDATE BOOKING STATUS
    // ==========================================

    private boolean isBookingPayable(
            Payment payment) {

        OffsetDateTime now =
                DateTimeUtils.nowUtc();


        if (payment.getAppointment() != null) {

            Appointment appointment =
                    payment.getAppointment();


            return appointment.getStatus()
                        == AppointmentStatus.REQUESTED

                    && appointment.getAvailability()
                            .getStartTime()
                            .isAfter(now);
        }


        if (payment.getLabBooking() != null) {

            LabBooking booking =
                    payment.getLabBooking();


            return booking.getStatus()
                        == LabBookingStatus.BOOKED

                    && booking.getBookingTime()
                            .isAfter(now);
        }


        return false;
    }


    // ==========================================
    // 8. VALIDATE PROVIDER ORDER
    // ==========================================

    private void validateProviderOrder(

            Payment payment,

            String provider,

            PaymentGateway.VerifiedPaymentEvent verified) {


        if (!Objects.equals(

                payment.getProvider(),

                provider)) {

            throw new ConflictException(
                    "Payment provider mismatch");
        }


        if (!Objects.equals(

                payment.getProviderOrderId(),

                verified.providerOrderId())) {

            throw new ConflictException(
                    "Provider order ID mismatch");
        }
    }


    // ==========================================
    // 9. VALIDATE DUPLICATE EVENT
    // ==========================================

    private void validateDuplicateEvent(

            PaymentEvent existingEvent,

            Payment payment,

            PaymentGateway.VerifiedPaymentEvent verified,

            BigDecimal eventAmount) {


        boolean samePayment =
                Objects.equals(

                    existingEvent.getPayment()
                                 .getPaymentId(),

                    payment.getPaymentId());


        boolean sameOrder =
                Objects.equals(

                    existingEvent.getProviderOrderId(),

                    verified.providerOrderId());


        boolean sameReference =
                Objects.equals(

                    existingEvent.getProviderPaymentId(),

                    verified.providerPaymentId());


        boolean sameStatus =
                Objects.equals(

                    existingEvent.getEventType(),

                    verified.status().name());


        boolean sameCurrency =
                Objects.equals(

                    existingEvent.getCurrency(),

                    verified.currency());


        boolean sameAmount =
                existingEvent.getAmount() != null

                && existingEvent.getAmount()
                        .compareTo(eventAmount) == 0;


        if (!samePayment

                || !sameOrder

                || !sameReference

                || !sameStatus

                || !sameCurrency

                || !sameAmount) {

            throw new ConflictException(
                    "Provider event ID reused with different data");
        }
    }


    // ==========================================
    // 10. SAVE EVENT RESULT
    // ==========================================

    private WebhookResult finishEvent(

            PaymentEvent event,

            Payment payment,

            PaymentEventStatus eventStatus,

            String failureReason) {


        event.setProcessingStatus(eventStatus);

        event.setFailureReason(failureReason);

        event.setProcessedAt(
                DateTimeUtils.nowUtc());


        PaymentEvent savedEvent =
                paymentEventRepository.saveAndFlush(
                        event);


        return new WebhookResult(

                payment.getPaymentId(),

                savedEvent.getProviderEventId(),

                payment.getStatus(),

                savedEvent.getProcessingStatus(),

                false
        );
    }


    // ==========================================
    // 11. WEBHOOK RESPONSE
    // ==========================================

    public record WebhookResult(

            Long paymentId,

            String eventId,

            PaymentStatus paymentStatus,

            PaymentEventStatus eventStatus,

            boolean duplicate

    ) {
    }

}
