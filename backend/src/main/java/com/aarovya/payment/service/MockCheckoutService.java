
package com.aarovya.payment.service;

import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;

import com.aarovya.payment.dto.MockCheckoutRequest;
import com.aarovya.payment.dto.PaymentResponse;
import com.aarovya.payment.entity.Payment;
import com.aarovya.payment.enums.PaymentStatus;
import com.aarovya.payment.gateway.PaymentGateway;
import com.aarovya.payment.repository.PaymentRepository;

import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ResourceNotFoundException;
import com.aarovya.clinical.exception.ServiceUnavailableException;


@Service
@Profile("(dev | test) & !prod & !production")
@ConditionalOnProperty(
        prefix = "aarovya.payment",
        name = "provider",
        havingValue = "mock"
)
public class MockCheckoutService {


    // ==========================================
    // 1. CONSTANTS
    // ==========================================

    private static final String PROVIDER = "MOCK";

    private static final String ALGORITHM =
            "HmacSHA256";


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final PaymentService paymentService;

    private final PaymentRepository paymentRepository;

    private final PaymentWebhookService
            paymentWebhookService;

    private final PaymentGateway paymentGateway;

    private final ObjectMapper objectMapper;

    private final String webhookSecret;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public MockCheckoutService(

            PaymentService paymentService,

            PaymentRepository paymentRepository,

            PaymentWebhookService paymentWebhookService,

            PaymentGateway paymentGateway,

            ObjectMapper objectMapper,

            @Value(
                "${aarovya.payment.mock.webhook-secret:}"
            )
            String webhookSecret) {

        this.paymentService = paymentService;

        this.paymentRepository = paymentRepository;

        this.paymentWebhookService =
                paymentWebhookService;

        this.paymentGateway = paymentGateway;

        this.objectMapper = objectMapper;

        this.webhookSecret = webhookSecret;


        if (webhookSecret == null
                || webhookSecret.length() < 32) {

            throw new IllegalStateException(
                    "Mock webhook secret is invalid");
        }
    }


    // ==========================================
    // 4. COMPLETE SIMULATED CHECKOUT
    // ==========================================

    @Transactional
    public PaymentWebhookService.WebhookResult
            completeCheckout(

                Long paymentId,

                MockCheckoutRequest request) {


        // ======================================
        // VALIDATE REQUEST
        // ======================================

        ValidationUtils.requirePositiveId(
                paymentId,
                "Payment ID");


        ValidationUtils.requireNonNull(
                request,
                "Mock checkout request");


        if (request.getSuccessful() == null) {

            throw new BadRequestException(
                    "Checkout outcome is required");
        }


        // ======================================
        // VERIFY MOCK PROVIDER
        // ======================================

        if (!PROVIDER.equals(
                paymentGateway.getProviderName())) {

            throw new ServiceUnavailableException(
                    "Mock payment provider is disabled");
        }


        // ======================================
        // VERIFY PAYMENT OWNERSHIP
        // ======================================

        PaymentResponse authorizedPayment =
                paymentService.getPaymentById(
                        paymentId);


        // Existing PaymentService verifies:
        // 1. Active authenticated user
        // 2. Patient or guardian role
        // 3. Original payer ownership
        // 4. Current patient payment access


        // ======================================
        // LOAD PAYMENT DETAILS
        // ======================================

        Payment payment =
                paymentRepository.findById(paymentId)

                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Payment not found"));


        if (!Objects.equals(

                authorizedPayment.getPayerId(),

                payment.getPayerId())) {

            throw new ResourceNotFoundException(
                    "Payment not found");
        }


        // ======================================
        // VERIFY PROVIDER AND ORDER
        // ======================================

        if (!PROVIDER.equals(
                payment.getProvider())) {

            throw new ConflictException(
                    "Payment does not use mock provider");
        }


        String providerOrderId =
                payment.getProviderOrderId();


        if (providerOrderId == null

                || !providerOrderId.startsWith(
                        "mock_order_")) {

            throw new ConflictException(
                    "Checkout order has not been created");
        }


        // ======================================
        // RESOLVE SIMULATED OUTCOME
        // ======================================

        boolean successful =
                request.getSuccessful();


        PaymentStatus expectedStatus =
                successful

                    ? PaymentStatus.SUCCESS

                    : PaymentStatus.FAILED;


        // Allow same-outcome retries

        if (payment.getStatus()
                != PaymentStatus.PENDING

                && payment.getStatus()
                        != expectedStatus) {

            throw new ConflictException(
                    "Payment cannot accept this outcome");
        }


        // ======================================
        // VALIDATE PAYMENT AMOUNT
        // ======================================

        ValidationUtils.requireValidMoney(

                payment.getAmount(),

                "Payment amount"
        );


        if (payment.getAmount().signum() <= 0) {

            throw new ConflictException(
                    "Invalid payment amount");
        }


        long amountInMinorUnits;

        try {

            amountInMinorUnits =
                    payment.getAmount()

                        .movePointRight(2)

                        .longValueExact();

        } catch (ArithmeticException ex) {

            throw new ConflictException(
                    "Invalid payment amount");
        }


        if (!"INR".equals(payment.getCurrency())) {

            throw new ConflictException(
                    "Unsupported payment currency");
        }


        // ======================================
        // GENERATE DETERMINISTIC IDENTIFIERS
        // ======================================

        String outcome =
                successful ? "SUCCESS" : "FAILED";


        String eventId =

                "mock_event_" +

                deterministicId(

                        providerOrderId
                        + ":event:"
                        + outcome
                );


        String providerPaymentId =

                "mock_pay_" +

                deterministicId(

                        providerOrderId
                        + ":payment"
                );


        // ======================================
        // GENERATE SERVER-SIDE WEBHOOK
        // ======================================

        Map<String, Object> event =
                new LinkedHashMap<>();


        event.put(
                "eventId",
                eventId);

        event.put(
                "providerOrderId",
                providerOrderId);

        event.put(
                "providerPaymentId",
                providerPaymentId);

        event.put(
                "amountInMinorUnits",
                amountInMinorUnits);

        event.put(
                "currency",
                payment.getCurrency());

        event.put(
                "status",
                outcome);


        String rawBody =
                serializeEvent(event);


        // ======================================
        // SIGN WEBHOOK
        // ======================================

        String signature =
                generateSignature(rawBody);


        // ======================================
        // PROCESS VERIFIED EVENT
        // ======================================

        return paymentWebhookService.processWebhook(

                PROVIDER,

                rawBody,

                signature
        );
    }


    // ==========================================
    // 5. DETERMINISTIC UUID
    // ==========================================

    private String deterministicId(
            String source) {

        return UUID.nameUUIDFromBytes(

                source.getBytes(
                        StandardCharsets.UTF_8)

        ).toString().replace("-", "");
    }


    // ==========================================
    // 6. SERIALIZE WEBHOOK EVENT
    // ==========================================

    private String serializeEvent(
            Map<String, Object> event) {

        try {

            return objectMapper
                    .writeValueAsString(event);

        } catch (Exception ex) {

            throw new ServiceUnavailableException(

                    "Unable to generate mock event",

                    ex
            );
        }
    }


    // ==========================================
    // 7. GENERATE HMAC SHA-256 SIGNATURE
    // ==========================================

    private String generateSignature(
            String rawBody) {

        try {

            Mac mac =
                    Mac.getInstance(ALGORITHM);


            SecretKeySpec secretKey =
                    new SecretKeySpec(

                        webhookSecret.getBytes(
                                StandardCharsets.UTF_8),

                        ALGORITHM
                    );


            mac.init(secretKey);


            byte[] signatureBytes =
                    mac.doFinal(

                        rawBody.getBytes(
                                StandardCharsets.UTF_8)
                    );


            return HexFormat.of()
                            .formatHex(signatureBytes);


        } catch (Exception ex) {

            throw new ServiceUnavailableException(

                    "Unable to sign mock payment event",

                    ex
            );
        }
    }

}
