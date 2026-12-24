package com.aarovya.payment.gateway;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.junit.jupiter.api.Test;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.fasterxml.jackson.databind.ObjectMapper;

class MockPaymentGatewayTest {
    private final String secret = UUID.randomUUID().toString() + UUID.randomUUID();
    private final MockPaymentGateway gateway = new MockPaymentGateway(new ObjectMapper(), secret);

    @Test
    void orderRetryIsDeterministicAndAmountMustBePositive() {
        var order = gateway.createOrder(1L, 15000, "INR", "test-key");
        assertThat(gateway.createOrder(1L, 15000, "INR", "test-key")).isEqualTo(order);
        assertThatThrownBy(() -> gateway.createOrder(1L, 0, "INR", "test-key"))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void validatesExactRawWebhookSignatureAndRejectsTampering() throws Exception {
        String order = gateway.createOrder(1L, 15000, "INR", "event-key").providerOrderId();
        String body = """
                {"eventId":"test-event","providerOrderId":"%s","providerPaymentId":"mock_pay_test",
                 "currency":"INR","status":"SUCCESS","amountInMinorUnits":15000}
                """.formatted(order);
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String signature = HexFormat.of()
                .formatHex(mac.doFinal(body.getBytes(StandardCharsets.UTF_8)));
        assertThat(gateway.verifyWebhook(body, signature).amountInMinorUnits()).isEqualTo(15000);
        assertThatThrownBy(() -> gateway.verifyWebhook(body.replace("15000", "1"), signature))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void rejectsSignedAmbiguousJson() throws Exception {
        String order = gateway.createOrder(1L, 15000, "INR", "event-key").providerOrderId();
        String body = """
                {"eventId":"test-event","providerOrderId":"%s","providerPaymentId":"mock_pay_test",
                 "currency":"INR","status":"SUCCESS","amountInMinorUnits":15000}
                """.formatted(order);
        assertThatThrownBy(() -> verifySigned(body.replace("\"status\":\"SUCCESS\"",
                "\"status\":\"FAILED\",\"status\":\"SUCCESS\"")))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> verifySigned(body + "{}"))
                .isInstanceOf(BadRequestException.class);
    }

    private void verifySigned(String body) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        gateway.verifyWebhook(body, HexFormat.of()
                .formatHex(mac.doFinal(body.getBytes(StandardCharsets.UTF_8))));
    }
}
