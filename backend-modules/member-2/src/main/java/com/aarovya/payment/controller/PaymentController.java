
package com.aarovya.payment.controller;

import org.springframework.beans.factory.ObjectProvider;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.payment.dto.PaymentIntentRequest;
import com.aarovya.payment.dto.PaymentIntentResponse;
import com.aarovya.payment.dto.PaymentResponse;
import com.aarovya.payment.dto.MockCheckoutRequest;

import com.aarovya.payment.service.PaymentService;
import com.aarovya.payment.service.PaymentOrderService;
import com.aarovya.payment.service.PaymentWebhookService;
import com.aarovya.payment.service.MockCheckoutService;

import com.aarovya.exception.ResourceNotFoundException;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {


    // ==========================================
    // 1. DEPENDENCIES
    // ==========================================

    private final PaymentService paymentService;

    private final PaymentOrderService paymentOrderService;

    private final PaymentWebhookService paymentWebhookService;

    private final ObjectProvider<MockCheckoutService>
            mockCheckoutServiceProvider;


    // ==========================================
    // 2. CONSTRUCTOR INJECTION
    // ==========================================

    public PaymentController(

            PaymentService paymentService,

            PaymentOrderService paymentOrderService,

            PaymentWebhookService paymentWebhookService,

            ObjectProvider<MockCheckoutService>
                    mockCheckoutServiceProvider) {

        this.paymentService = paymentService;

        this.paymentOrderService = paymentOrderService;

        this.paymentWebhookService = paymentWebhookService;

        this.mockCheckoutServiceProvider =
                mockCheckoutServiceProvider;
    }


    // ==========================================
    // 3. CREATE PAYMENT INTENT
    // ==========================================

    @PostMapping("/intents")
    public ResponseEntity<PaymentIntentResponse>
            createPaymentIntent(

                @Valid
                @RequestBody
                PaymentIntentRequest request,

                @RequestHeader("Idempotency-Key")
                String idempotencyKey) {

        PaymentIntentResponse response =
                paymentOrderService.createPaymentIntent(
                        request,
                        idempotencyKey);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // 4. GET PAYMENT DETAILS
    // ==========================================

    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentResponse>
            getPaymentById(

                @PathVariable("paymentId")
                Long paymentId) {

        return ResponseEntity.ok(

                paymentService.getPaymentById(
                        paymentId)
        );
    }


    // ==========================================
    // 5. PROCESS SIGNED PAYMENT WEBHOOK
    // ==========================================

    @PostMapping(
            value = "/webhooks/{provider}",
            consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<PaymentWebhookService.WebhookResult>
            processWebhook(

                @PathVariable("provider")
                String provider,

                @RequestHeader("X-Payment-Signature")
                String signature,

                @RequestBody
                String rawBody) {

        PaymentWebhookService.WebhookResult response =
                paymentWebhookService.processWebhook(
                        provider,
                        rawBody,
                        signature);

        return ResponseEntity.ok(response);
    }


    // ==========================================
    // 6. MOCK CHECKOUT — DEV / TEST ONLY
    // ==========================================

    @PostMapping("/{paymentId}/mock-checkout")
    public ResponseEntity<PaymentWebhookService.WebhookResult>
            completeMockCheckout(

                @PathVariable("paymentId")
                Long paymentId,

                @Valid
                @RequestBody
                MockCheckoutRequest request) {

        MockCheckoutService mockCheckoutService =
                mockCheckoutServiceProvider.getIfAvailable();

        if (mockCheckoutService == null) {

            throw new ResourceNotFoundException(
                    "Mock checkout is not available");
        }

        PaymentWebhookService.WebhookResult response =
                mockCheckoutService.completeCheckout(
                        paymentId,
                        request);

        return ResponseEntity.ok(response);
    }

}
