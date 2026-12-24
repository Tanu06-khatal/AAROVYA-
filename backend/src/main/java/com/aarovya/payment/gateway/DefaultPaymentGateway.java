
package com.aarovya.payment.gateway;

import org.springframework.stereotype.Component;

import org.springframework.boot.autoconfigure.condition
        .ConditionalOnProperty;

import com.aarovya.clinical.exception.ServiceUnavailableException;


@Component
@ConditionalOnProperty(
        prefix = "aarovya.payment",
        name = "provider",
        havingValue = "disabled",
        matchIfMissing = true
)
public class DefaultPaymentGateway
        implements PaymentGateway {


    @Override
    public String getProviderName() {

        return "UNCONFIGURED";
    }


    @Override
    public CheckoutOrder createOrder(

            Long paymentId,

            long amountInMinorUnits,

            String currency,

            String idempotencyKey) {

        throw new ServiceUnavailableException(
                "Payment provider is disabled");
    }


    @Override
    public VerifiedPaymentEvent verifyWebhook(

            String rawBody,

            String signature) {

        throw new ServiceUnavailableException(
                "Payment webhook verification is disabled");
    }

}
