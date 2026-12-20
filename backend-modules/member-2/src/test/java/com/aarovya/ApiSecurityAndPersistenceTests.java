package com.aarovya;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import com.aarovya.doctor.repository.DoctorProfileRepository;
import com.aarovya.exception.ServiceUnavailableException;
import com.aarovya.notification.enums.NotificationType;
import com.aarovya.notification.event.BusinessNotificationEvent;
import com.aarovya.notification.event.BusinessNotificationListener;
import com.aarovya.notification.service.NotificationService;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
class ApiSecurityAndPersistenceTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired DoctorProfileRepository doctors;
    @Autowired JdbcTemplate jdbc;
    @Autowired ApplicationEventPublisher events;
    @Autowired PlatformTransactionManager transactions;
    @Autowired BusinessNotificationListener notifications;
    @Value("${aarovya.security.jwt.secret}") String secret;
    @Value("${aarovya.security.jwt.issuer}") String issuer;
    @Value("${aarovya.security.jwt.audience}") String audience;

    private static final String PATH = "/api/v1/doctors/me";
    private static final String BODY = """
            {"specialization":"Synthetic","qualification":"Synthetic",
             "registrationNumber":"API-TEST-JUNIT-202","experienceYears":0,"consultationFee":0}
            """;

    @Test
    void rejectsMissingAndMalformedAuthentication() throws Exception {
        mvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isUnauthorized());
        mvc.perform(post(PATH).header("Authorization", "Bearer invalid")
                .contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsOversizedAndInvalidUtf8WebhookBodies() throws Exception {
        String path = "/api/v1/payments/webhooks/mock";
        String signature = "0".repeat(64);
        mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON)
                .header("X-Payment-Signature", signature)
                .content("x".repeat(16385)))
                .andExpect(status().isBadRequest());
        mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON)
                .header("X-Payment-Signature", signature)
                .content(new byte[] {(byte) 0xc3, 0x28}))
                .andExpect(status().isBadRequest());
    }

    @Test
    void allowsConfiguredFrontendOriginAndRejectsForeignOrigin() throws Exception {
        mvc.perform(options(PATH).header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
        mvc.perform(options(PATH).header("Origin", "https://untrusted.invalid")
                .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void rejectsPatientAndUntrustedRole() throws Exception {
        createWith(token(101, "PATIENT", Instant.now()), BODY).andExpect(status().isForbidden());
        createWith(token(101, "DOCTOR", Instant.now()), BODY).andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsExpiredTokenAndInvalidBody() throws Exception {
        createWith(token(202, "DOCTOR", Instant.now().minusSeconds(1000)), BODY)
                .andExpect(status().isUnauthorized());
        createWith(token(202, "DOCTOR", Instant.now()), "{}")
                .andExpect(status().isBadRequest());
    }

    @Test
    void createsPendingProfileAndRejectsDuplicate() throws Exception {
        String accessToken = token(202, "DOCTOR", Instant.now());
        createWith(accessToken, BODY).andExpect(status().isCreated());
        assertThat(doctors.findByUserId(202L)).isPresent().get()
                .satisfies(doctor -> {
                    assertThat(doctor.getRegistrationNumber()).isEqualTo("API-TEST-JUNIT-202");
                    assertThat(doctor.getVerificationStatus().name()).isEqualTo("PENDING");
                });
        createWith(accessToken, BODY).andExpect(status().isConflict());
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void businessNotificationCommitsAndRollbackDoesNotDeliver() {
        TransactionTemplate tx = new TransactionTemplate(transactions);
        BusinessNotificationEvent committed = new BusinessNotificationEvent(101L,
                "Committed synthetic notification " + UUID.randomUUID(), "Test only",
                NotificationType.GENERAL);
        tx.executeWithoutResult(status -> events.publishEvent(committed));
        assertThat(outboxCount(committed)).isZero();
        assertThat(notificationCount(committed)).isEqualTo(1);

        BusinessNotificationEvent rolledBack = new BusinessNotificationEvent(101L,
                "Rolled-back synthetic notification " + UUID.randomUUID(), "Test only",
                NotificationType.GENERAL);
        tx.executeWithoutResult(status -> {
            events.publishEvent(rolledBack);
            status.setRollbackOnly();
        });
        assertThat(outboxCount(rolledBack)).isZero();
        assertThat(notificationCount(rolledBack)).isZero();
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void pendingNotificationSurvivesDeliveryFailureAndRetriesExactlyOnce() {
        TransactionTemplate tx = new TransactionTemplate(transactions);
        BusinessNotificationEvent event = new BusinessNotificationEvent(101L,
                "Retried synthetic notification " + UUID.randomUUID(), "Test only",
                NotificationType.GENERAL);
        tx.executeWithoutResult(status -> notifications.persistNotification(event));

        NotificationService unavailable = mock(NotificationService.class);
        when(unavailable.createNotification(anyLong(), anyString(), anyString(), any()))
                .thenThrow(new ServiceUnavailableException("Synthetic delivery failure"));
        BusinessNotificationListener failing =
                new BusinessNotificationListener(unavailable, jdbc, transactions);
        failing.handleNotification(event);
        assertThat(outboxCount(event)).isEqualTo(1);
        assertThat(notificationCount(event)).isZero();
        assertThat(jdbc.queryForObject(
                "SELECT attempt_count FROM notification_outbox WHERE event_id = ?",
                Integer.class, event.eventId())).isEqualTo(1);

        // A worker holding an old selection must respect the new retry time.
        notifications.handleNotification(event);
        assertThat(outboxCount(event)).isEqualTo(1);
        assertThat(notificationCount(event)).isZero();

        jdbc.update("UPDATE notification_outbox SET retry_after = CURRENT_TIMESTAMP WHERE event_id = ?",
                event.eventId());
        notifications.retryPendingNotifications();
        notifications.retryPendingNotifications();
        assertThat(outboxCount(event)).isZero();
        assertThat(notificationCount(event)).isEqualTo(1);
    }

    private long outboxCount(BusinessNotificationEvent event) {
        return jdbc.queryForObject("SELECT count(*) FROM notification_outbox WHERE event_id = ?",
                Long.class, event.eventId());
    }

    private long notificationCount(BusinessNotificationEvent event) {
        return jdbc.queryForObject("SELECT count(*) FROM notifications WHERE user_id = ? AND title = ?",
                Long.class, event.recipientId(), event.title());
    }

    private org.springframework.test.web.servlet.ResultActions createWith(String token, String body)
            throws Exception {
        return mvc.perform(post(PATH).header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private String token(long userId, String role, Instant issuedAt) throws Exception {
        Base64.Encoder encoder = Base64.getUrlEncoder().withoutPadding();
        String header = encoder.encodeToString(mapper.writeValueAsBytes(Map.of("alg", "HS256",
                "typ", "JWT")));
        String payload = encoder.encodeToString(mapper.writeValueAsBytes(Map.of(
                "sub", Long.toString(userId), "userId", userId, "roles", List.of(role),
                "iss", issuer, "aud", List.of(audience), "tokenType", "access",
                "iat", issuedAt.getEpochSecond(), "nbf", issuedAt.getEpochSecond(),
                "exp", issuedAt.plusSeconds(900).getEpochSecond(), "jti", UUID.randomUUID().toString())));
        String input = header + "." + payload;
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(Base64.getDecoder().decode(secret), "HmacSHA256"));
        return input + "." + encoder.encodeToString(mac.doFinal(input.getBytes(StandardCharsets.UTF_8)));
    }
}
