package com.aarovya.payment.gateway;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ServiceUnavailableException;


@Component
@Profile("(dev | test) & !prod & !production")
@ConditionalOnProperty(
        prefix = "aarovya.payment",
        name = "provider",
        havingValue = "mock"
)
public class MockPaymentGateway
        implements PaymentGateway {


    // ==========================================
    // 1. CONSTANTS
    // ==========================================

    private static final String PROVIDER = "MOCK";

    private static final String CURRENCY = "INR";

    private static final String ALGORITHM =
            "HmacSHA256";


    // ==========================================
    // 2. DEPENDENCIES
    // ==========================================

    private final ObjectMapper objectMapper;

    private final String webhookSecret;


    // ==========================================
    // 3. CONSTRUCTOR
    // ==========================================

    public MockPaymentGateway(

            ObjectMapper objectMapper,

            @Value(
                "${aarovya.payment.mock.webhook-secret:}"
            )
            String webhookSecret) {

        this.objectMapper = objectMapper;

        this.webhookSecret = webhookSecret;

        if (webhookSecret == null
                || webhookSecret.length() < 32) {

            throw new IllegalStateException(
                "Mock payment webhook secret must "
                + "contain at least 32 characters"
            );
        }
    }


    // ==========================================
    // 4. PROVIDER NAME
    // ==========================================

    @Override
    public String getProviderName() {

        return PROVIDER;
    }


    // ==========================================
    // 5. CREATE SIMULATED CHECKOUT ORDER
    // ==========================================

    @Override
    public CheckoutOrder createOrder(

            Long paymentId,

            long amountInMinorUnits,

            String currency,

            String idempotencyKey) {


        if (paymentId == null
                || paymentId <= 0) {

            throw new BadRequestException(
                    "Invalid payment ID");
        }


        if (amountInMinorUnits <= 0) {

            throw new BadRequestException(
                    "Payment amount must be positive");
        }


        if (!CURRENCY.equals(currency)) {

            throw new BadRequestException(
                    "Only INR currency is supported");
        }


        if (idempotencyKey == null
                || idempotencyKey.isBlank()
                || idempotencyKey.length() > 200) {

            throw new BadRequestException(
                    "Invalid idempotency key");
        }


        // Deterministic order ID for safe retries

        String orderSource =

                paymentId + ":"
                + amountInMinorUnits + ":"
                + currency + ":"
                + idempotencyKey;


        UUID orderUuid = UUID.nameUUIDFromBytes(

                orderSource.getBytes(
                        StandardCharsets.UTF_8)
        );


        String providerOrderId =

                "mock_order_" +

                orderUuid.toString()
                         .replace("-", "");


        return new CheckoutOrder(

                providerOrderId,

                "mock_checkout",

                amountInMinorUnits,

                currency
        );
    }


    // ==========================================
    // 6. VERIFY MOCK WEBHOOK
    // ==========================================

    @Override
    public VerifiedPaymentEvent verifyWebhook(

            String rawBody,

            String signature) {


        if (rawBody == null
                || rawBody.isBlank()
                || rawBody.getBytes(StandardCharsets.UTF_8).length > MAX_WEBHOOK_BODY_BYTES) {

            throw new BadRequestException(
                    "Invalid webhook body");
        }


        if (signature == null
                || !signature.matches(
                        "[a-fA-F0-9]{64}")) {

            throw new ForbiddenException(
                    "Invalid webhook signature");
        }


        // Verify signature before parsing JSON

        String expectedSignature =
                calculateSignature(rawBody);


        byte[] expectedBytes =
                HexFormat.of()
                         .parseHex(expectedSignature);


        byte[] suppliedBytes =
                HexFormat.of()
                         .parseHex(signature);


        if (!MessageDigest.isEqual(
                expectedBytes,
                suppliedBytes)) {

            throw new ForbiddenException(
                    "Webhook signature verification failed");
        }


        try {

            JsonNode root =
                    objectMapper.reader()
                        .with(DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY,
                                DeserializationFeature.FAIL_ON_TRAILING_TOKENS)
                        .readTree(rawBody);


            if (root == null
                    || !root.isObject()) {

                throw new BadRequestException(
                        "Invalid webhook JSON");
            }


            String eventId =
                    requireText(
                            root,
                            "eventId",
                            200);


            String providerOrderId =
                    requireText(
                            root,
                            "providerOrderId",
                            200);


            String providerPaymentId =
                    requireText(
                            root,
                            "providerPaymentId",
                            200);


            String currency =
                    requireText(
                            root,
                            "currency",
                            3);


            String status =
                    requireText(
                            root,
                            "status",
                            20);


            JsonNode amountNode =
                    root.get("amountInMinorUnits");


            if (amountNode == null
                    || !amountNode.isIntegralNumber()
                    || !amountNode.canConvertToLong()) {

                throw new BadRequestException(
                        "Invalid webhook amount");
            }


            long amountInMinorUnits =
                    amountNode.longValue();


            if (amountInMinorUnits <= 0
                    || amountInMinorUnits
                            > 999999999999L) {

                throw new BadRequestException(
                        "Invalid webhook amount");
            }


            if (!CURRENCY.equals(currency)) {

                throw new BadRequestException(
                        "Invalid webhook currency");
            }


            if (!providerOrderId.startsWith(
                    "mock_order_")) {

                throw new BadRequestException(
                        "Invalid mock order ID");
            }


            if (!providerPaymentId.startsWith(
                    "mock_pay_")) {

                throw new BadRequestException(
                        "Invalid mock payment ID");
            }


            EventStatus eventStatus;


            try {

                eventStatus =
                        EventStatus.valueOf(status);

            } catch (IllegalArgumentException ex) {

                throw new BadRequestException(
                        "Unsupported webhook status");
            }


            return new VerifiedPaymentEvent(

                    eventId,

                    providerOrderId,

                    providerPaymentId,

                    amountInMinorUnits,

                    currency,

                    eventStatus
            );


        } catch (BadRequestException ex) {

            throw ex;

        } catch (Exception ex) {

            throw new BadRequestException(
                    "Unable to parse mock payment event");
        }
    }


    // ==========================================
    // 7. HMAC SHA-256 SIGNATURE
    // ==========================================

    private String calculateSignature(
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
                    "Mock webhook verification unavailable",
                    ex);
        }
    }


    // ==========================================
    // 8. VALIDATE JSON TEXT FIELD
    // ==========================================

    private String requireText(

            JsonNode root,

            String fieldName,

            int maxLength) {


        JsonNode node =
                root.get(fieldName);


        if (node == null
                || !node.isTextual()) {

            throw new BadRequestException(
                    "Missing or invalid " + fieldName);
        }


        String value =
                node.asText();


        if (value.isBlank()
                || value.length() > maxLength
                || !value.equals(value.strip())) {

            throw new BadRequestException(
                    "Invalid " + fieldName);
        }


        return value;
    }

}
