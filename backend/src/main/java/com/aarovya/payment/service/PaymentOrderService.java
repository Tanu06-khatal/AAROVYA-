
package com.aarovya.payment.service;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.payment.dto.PaymentIntentRequest;
import com.aarovya.payment.dto.PaymentIntentResponse;
import com.aarovya.payment.dto.PaymentResponse;

import com.aarovya.payment.enums.PaymentStatus;

import com.aarovya.payment.gateway.PaymentGateway;

import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ServiceUnavailableException;


@Service
public class PaymentOrderService {


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final PaymentService paymentService;

    private final PaymentGateway paymentGateway;

    private final PaymentOrderPersistenceService
            paymentOrderPersistenceService;


    // ==========================================
    // 2. CONSTRUCTOR
    // ==========================================

    public PaymentOrderService(

            PaymentService paymentService,

            PaymentGateway paymentGateway,

            PaymentOrderPersistenceService
                    paymentOrderPersistenceService) {

        this.paymentService = paymentService;

        this.paymentGateway = paymentGateway;

        this.paymentOrderPersistenceService =
                paymentOrderPersistenceService;
    }


    // ==========================================
    // 3. CREATE PAYMENT INTENT
    // ==========================================

    @Transactional(propagation = Propagation.NEVER)
    public PaymentIntentResponse createPaymentIntent(

            PaymentIntentRequest request,

            String idempotencyKey) {


        // ======================================
        // VALIDATE REQUEST
        // ======================================

        ValidationUtils.requireNonNull(

                request,

                "Payment intent request"
        );


        String validKey =
                ValidationUtils.normalizeRequiredText(

                        idempotencyKey,

                        200,

                        "Idempotency key"
                );


        // ======================================
        // CHECK PAYMENT PROVIDER
        // ======================================

        String provider =
                paymentGateway.getProviderName();


        if (!"MOCK".equals(provider)) {

            throw new ServiceUnavailableException(
                    "Mock payment provider is not enabled");
        }


        // ======================================
        // RESERVE PAYMENT IN DATABASE
        // ======================================

        PaymentResponse reservation =
                paymentService.reservePayment(

                        request,

                        validKey
                );


        // Reservation transaction is committed
        // before provider order creation.


        if (reservation.getStatus()
                != PaymentStatus.PENDING) {

            throw new ConflictException(
                    "Payment is no longer pending");
        }


        // ======================================
        // CONVERT INR TO PAISE
        // ======================================

        long amountInMinorUnits =
                convertToMinorUnits(
                        reservation.getAmount());


        // ======================================
        // CREATE MOCK PROVIDER ORDER
        // ======================================

        PaymentGateway.CheckoutOrder order =
                paymentGateway.createOrder(

                        reservation.getPaymentId(),

                        amountInMinorUnits,

                        reservation.getCurrency(),

                        validKey
                );


        if (order == null) {

            throw new ServiceUnavailableException(
                    "Payment provider returned no order");
        }


        // ======================================
        // VALIDATE PROVIDER RESPONSE
        // ======================================

        if (order.amountInMinorUnits()
                != amountInMinorUnits) {

            throw new ConflictException(
                    "Provider returned incorrect amount");
        }


        if (!reservation.getCurrency()
                .equals(order.currency())) {

            throw new ConflictException(
                    "Provider returned incorrect currency");
        }


        // ======================================
        // PERSIST PROVIDER ORDER
        // ======================================

        return paymentOrderPersistenceService
                .saveProviderOrder(

                        reservation.getPaymentId(),

                        provider,

                        order
                );
    }


    // ==========================================
    // 4. CONVERT RUPEES TO PAISE
    // ==========================================

    private long convertToMinorUnits(
            BigDecimal amount) {


        ValidationUtils.requireValidMoney(

                amount,

                "Payment amount"
        );


        if (amount.signum() <= 0) {

            throw new ConflictException(
                    "Payment amount must be positive");
        }


        try {

            return amount.movePointRight(2)
                         .longValueExact();


        } catch (ArithmeticException ex) {

            throw new ConflictException(
                    "Invalid payment amount");
        }
    }

}
