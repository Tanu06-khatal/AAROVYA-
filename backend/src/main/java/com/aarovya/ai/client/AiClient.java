package com.aarovya.ai.client;

import java.net.URI;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import com.fasterxml.jackson.databind.JsonNode;
import com.aarovya.ai.dto.internal.*;
import com.aarovya.ai.enums.AiJobStatus;
import com.aarovya.record.exception.RecordException;

@Component
public class AiClient {
    private final RestClient client;
    private final boolean configured;

    public AiClient(@Value("${aarovya.ai.base-url}") String baseUrl,
            @Value("${aarovya.ai.service-secret}") String secret,
            @Value("${aarovya.ai.connect-timeout}") Duration connectTimeout,
            @Value("${aarovya.ai.read-timeout}") Duration readTimeout) {
        URI uri = URI.create(baseUrl);
        boolean loopback = "127.0.0.1".equals(uri.getHost()) || "localhost".equals(uri.getHost());
        configured = !secret.isBlank() && uri.getHost() != null && uri.getUserInfo() == null
                && uri.getQuery() == null && uri.getFragment() == null
                && ("https".equals(uri.getScheme()) || (loopback && "http".equals(uri.getScheme())));
        HttpClient.Builder transport = HttpClient.newBuilder().connectTimeout(connectTimeout)
                .followRedirects(HttpClient.Redirect.NEVER);
        if ("http".equals(uri.getScheme())) {
            // The local ASGI server expects HTTP/1.1 request framing.
            transport.version(HttpClient.Version.HTTP_1_1);
        }
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(transport.build());
        factory.setReadTimeout(readTimeout);
        client = RestClient.builder().baseUrl(baseUrl).requestFactory(factory)
                .defaultHeaders(headers -> { if (configured) headers.setBearerAuth(secret); }).build();
    }

    public void ensureConfigured() {
        if (!configured) throw unavailable();
    }

    public AiStatusResponse submit(AiSubmitRequest request) {
        return status(call(HttpMethod.POST, "/jobs", request, 202), request.getJobId(), false);
    }

    public AiStatusResponse getJob(String jobId) {
        id(jobId);
        return status(call(HttpMethod.GET, "/jobs/" + jobId, null, 200), jobId, true);
    }

    public void cancel(String jobId) {
        id(jobId);
        call(HttpMethod.POST, "/jobs/" + jobId + "/cancel", null, 202);
    }

    public AiChatResponse chat(AiChatRequest request) {
        JsonNode body = call(HttpMethod.POST, "/chat", request, 200);
        List<AiCitation> citations = new ArrayList<>();
        for (JsonNode item : array(body, "citations")) {
            String version = optionalId(item, "recordVersionId");
            String source = optionalId(item, "sourceId");
            JsonNode page = item.path("pageNumber");
            if ((version == null) == (source == null)
                    || (version != null && (!page.isIntegralNumber() || !page.canConvertToInt() || page.asInt() < 1))
                    || (!page.isMissingNode() && !page.isNull() && (!page.isIntegralNumber() || !page.canConvertToInt() || page.asInt() < 1)))
                throw unavailable();
            citations.add(new AiCitation(version, source, page.isIntegralNumber() ? page.asInt() : null,
                    id(value(item, "chunkId"))));
        }
        JsonNode deps = body.path("sourceDependencies");
        return new AiChatResponse(id(value(body, "messageId")), value(body, "message"), citations,
                value(body, "modelVersion"), strings(body, "limitations", false),
                new AiSourceDependencies(strings(deps, "recordVersionIds", true),
                        strings(deps, "knowledgeSourceIds", true)));
    }

    public AiInvalidateResponse invalidate(AiInvalidateRequest request) {
        JsonNode body = call(HttpMethod.POST, "/indexes/invalidate", request, 202);
        return new AiInvalidateResponse(id(value(body, "operationId")), value(body, "status"));
    }

    public AiHealthResponse health() {
        JsonNode body = call(HttpMethod.GET, "/health", null, 200);
        JsonNode embeddingReady = body.has("embedding")
                ? body.path("embedding").path("ready")
                : body.path("embeddingReady");
        if (!embeddingReady.isBoolean()) throw unavailable();
        return new AiHealthResponse(value(body, "status"), value(body, "database"),
                embeddingReady.booleanValue());
    }

    private JsonNode call(HttpMethod method, String path, Object payload, int expected) {
        ensureConfigured();
        try {
            RestClient.RequestBodySpec request = client.method(method).uri(path).accept(MediaType.APPLICATION_JSON);
            if (payload != null) request.contentType(MediaType.APPLICATION_JSON).body(payload);
            // Cancellation may have an empty response.
            ResponseEntity<JsonNode> response = request.retrieve().toEntity(JsonNode.class);
            if (response.getStatusCode().value() != expected) throw unavailable();
            if (path.endsWith("/cancel")) return null;
            if (response.getBody() == null || !response.getBody().isObject()) throw unavailable();
            return response.getBody();
        } catch (RestClientResponseException ex) {
            if (ex.getStatusCode().value() == 409)
                throw new AiDispatchRejectedException(HttpStatus.CONFLICT, "AI_INTERNAL_CONFLICT", "AI operation conflicts with current state.");
            if (ex.getStatusCode().value() == 429)
                throw new AiDispatchRejectedException(HttpStatus.TOO_MANY_REQUESTS, "AI_RATE_LIMIT", "AI service rate limit reached.");
            // An explicit client rejection confirms non-acceptance; timeout and server
            // errors can occur after acceptance.
            if (ex.getStatusCode().is4xxClientError() && ex.getStatusCode().value() != 408)
                throw new AiDispatchRejectedException(HttpStatus.SERVICE_UNAVAILABLE, "AI_REQUEST_REJECTED",
                        "AI service rejected the operation.");
            throw unavailable();
        } catch (RestClientException ex) {
            // Never expose internal response bodies, credentials or medical text.
            throw unavailable();
        }
    }

    private AiStatusResponse status(JsonNode body, String expectedId, boolean polling) {
        String jobId = id(value(body, "jobId"));
        if (!jobId.equals(expectedId)) throw unavailable();
        AiJobStatus status;
        try {
            status = AiJobStatus.valueOf(value(body, "status"));
        } catch (IllegalArgumentException ex) {
            throw unavailable();
        }
        List<String> artifacts = polling ? strings(body, "artifactIds", true) : List.of();
        String error = body.hasNonNull("errorCode") ? value(body, "errorCode") : null;
        return new AiStatusResponse(jobId, status, artifacts, error);
    }

    private static JsonNode array(JsonNode node, String name) {
        JsonNode result = node.path(name);
        if (!result.isArray()) throw unavailable();
        return result;
    }

    private static List<String> strings(JsonNode node, String name, boolean ids) {
        List<String> result = new ArrayList<>();
        for (JsonNode element : array(node, name)) {
            if (!element.isTextual() || element.asText().isBlank()) throw unavailable();
            result.add(ids ? id(element.asText()) : element.asText());
        }
        return result;
    }

    private static String value(JsonNode node, String name) {
        JsonNode value = node.path(name);
        if (!value.isTextual() || value.asText().isBlank()) throw unavailable();
        return value.asText();
    }

    private static String optionalId(JsonNode node, String name) {
        return node.hasNonNull(name) ? id(value(node, name)) : null;
    }

    public static String id(String value) {
        try {
            if (value != null && value.matches("[1-9][0-9]{0,18}") && Long.parseLong(value) > 0) return value;
        } catch (NumberFormatException ex) {
            throw unavailable();
        }
        throw unavailable();
    }

    public static RecordException unavailable() {
        return new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "AI_UNAVAILABLE", "AI dependency is unavailable.");
    }
}
