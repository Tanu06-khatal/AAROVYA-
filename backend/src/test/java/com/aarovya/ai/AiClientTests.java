package com.aarovya.ai;

import static org.junit.jupiter.api.Assertions.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.*;
import org.springframework.http.HttpStatus;
import com.aarovya.ai.client.AiClient;
import com.aarovya.ai.dto.internal.*;
import com.aarovya.ai.enums.AiJobStatus;
import com.aarovya.record.exception.RecordException;

class AiClientTests {
    private HttpServer server;
    private String base;
    private final AtomicReference<String> received = new AtomicReference<>();
    private final AtomicReference<String> auth = new AtomicReference<>();
    private final AtomicReference<String> path = new AtomicReference<>();
    private final AtomicReference<String> upgrade = new AtomicReference<>();
    private String response;
    private int status;
    private long delay;

    @BeforeEach
    void start() throws Exception {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        base = "http://127.0.0.1:" + server.getAddress().getPort() + "/internal/v1";
        server.createContext("/internal/v1", exchange -> {
            try {
                path.set(exchange.getRequestMethod() + " " + exchange.getRequestURI().getPath());
                auth.set(exchange.getRequestHeaders().getFirst("Authorization"));
                upgrade.set(exchange.getRequestHeaders().getFirst("Upgrade"));
                received.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
                if (delay > 0) Thread.sleep(delay);
                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(status, bytes.length == 0 ? -1 : bytes.length);
                if (bytes.length != 0) exchange.getResponseBody().write(bytes);
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
            } finally {
                exchange.close();
            }
        });
        server.start();
    }

    @AfterEach
    void stop() {
        server.stop(0);
    }

    @Test
    void allSixInternalOperationsUseServiceCredentialAndStringIds() {
        AiClient client = client();
        status = 202;
        response = "{\"jobId\":\"12\",\"status\":\"QUEUED\"}";
        assertEquals(AiJobStatus.QUEUED, client.submit(new AiSubmitRequest("12", "OCR", null, "en")).getStatus());
        assertEquals("POST /internal/v1/jobs", path.get());
        assertEquals("Bearer synthetic-service-secret", auth.get());
        assertTrue(received.get().contains("\"jobId\":\"12\""));
        assertNull(upgrade.get(), "Cleartext FastAPI calls must use HTTP/1.1 without an upgrade");
        status = 200;
        response = "{\"jobId\":\"12\",\"status\":\"COMPLETED\",\"artifactIds\":[\"7\"]}";
        assertEquals(List.of("7"), client.getJob("12").getArtifactIds());
        assertEquals("GET /internal/v1/jobs/12", path.get());
        status = 202;
        response = "";
        client.cancel("12");
        assertEquals("POST /internal/v1/jobs/12/cancel", path.get());
        status = 200;
        response = "{\"messageId\":\"21\",\"message\":\"Synthetic\",\"citations\":[],\"modelVersion\":\"mock\","
                + "\"limitations\":[],\"sourceDependencies\":{\"recordVersionIds\":[\"10\"],\"knowledgeSourceIds\":[]}}";
        assertEquals("21", client.chat(new AiChatRequest("3", "Synthetic", null, "mr", "request")).getMessageId());
        assertEquals("POST /internal/v1/chat", path.get());
        status = 202;
        response = "{\"operationId\":\"2\",\"status\":\"QUEUED\"}";
        assertEquals("2", client.invalidate(new AiInvalidateRequest(List.of("10"), "request", "REVOKED")).getOperationId());
        assertEquals("POST /internal/v1/indexes/invalidate", path.get());
        status = 200;
        response = "{\"status\":\"OK\",\"database\":\"OK\",\"embeddingReady\":true}";
        assertTrue(client.health().getEmbeddingReady());
        assertEquals("GET /internal/v1/health", path.get());
        response = """
                {"status":"ready","database":"ready","embedding":{"provider":"local","model":"local","ready":true}}
                """;
        var health = client.health();
        assertEquals("ready", health.getDatabase());
        assertTrue(health.getEmbeddingReady());
    }

    @Test
    void numericIdWrongIdUnknownStateAndMalformedResponseRejected() {
        AiClient client = client();
        status = 200;
        for (String body : List.of("{\"jobId\":12,\"status\":\"RUNNING\",\"artifactIds\":[]}",
                "{\"jobId\":\"13\",\"status\":\"RUNNING\",\"artifactIds\":[]}",
                "{\"jobId\":\"12\",\"status\":\"UNKNOWN\",\"artifactIds\":[]}", "not-json")) {
            response = body;
            assertUnavailable(() -> client.getJob("12"));
        }
    }

    @Test
    void missingCredentialsNeverMakesRequest() {
        AiClient client = new AiClient(base, "", Duration.ofSeconds(1), Duration.ofSeconds(1));
        assertUnavailable(client::health);
        assertNull(path.get());
    }

    @Test
    void failureTimeoutAndUnavailableServiceAreSanitized() {
        AiClient client = client();
        status = 503;
        response = "{\"error\":\"sensitive synthetic medical text\"}";
        RecordException failure = assertThrows(RecordException.class, client::health);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, failure.getStatus());
        assertFalse(failure.getMessage().contains("synthetic"));
        status = 200;
        response = "{}";
        delay = 500;
        AiClient shortTimeout = new AiClient(base, "synthetic-secret", Duration.ofSeconds(1), Duration.ofMillis(100));
        assertUnavailable(shortTimeout::health);
        server.stop(0);
        assertUnavailable(client::health);
    }

    private AiClient client() {
        return new AiClient(base, "synthetic-service-secret", Duration.ofSeconds(1), Duration.ofSeconds(2));
    }

    private void assertUnavailable(Runnable call) {
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class, call::run).getStatus());
    }
}
