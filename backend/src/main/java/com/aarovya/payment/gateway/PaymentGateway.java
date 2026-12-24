
package com.aarovya.payment.gateway;

public interface PaymentGateway {

    int MAX_WEBHOOK_BODY_BYTES = 16384;

    // Payment provider name

    String getProviderName();


    // Create provider checkout order

    CheckoutOrder createOrder(
            Long paymentId,
            long amountInMinorUnits,
            String currency,
            String idempotencyKey
    );


    // Verify webhook signature and event

    VerifiedPaymentEvent verifyWebhook(
            String rawBody,
            String signature
    );


    // Provider checkout order response

    record CheckoutOrder(

            String providerOrderId,

            String checkoutKey,

            long amountInMinorUnits,

            String currency

    ) {
    }


    // Verified provider payment event

    record VerifiedPaymentEvent(

            String eventId,

            String providerOrderId,

            String providerPaymentId,

            long amountInMinorUnits,

            String currency,

            EventStatus status

    ) {
    }


    // Supported normalized provider event statuses

    enum EventStatus {

        SUCCESS,

        FAILED,

        REFUNDED,

        IGNORED

    }

}
