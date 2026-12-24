package com.aarovya.ai.integration;

import java.io.IOException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Supplier;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Component;

import com.aarovya.ai.client.AiClient;
import com.aarovya.ai.dto.internal.AiCitation;
import com.aarovya.ai.dto.internal.AiSourceDependencies;
import com.aarovya.ai.dto.internal.AiStoredMessage;
import com.aarovya.ai.dto.response.AiArtifactResponse;
import com.aarovya.ai.dto.response.AiMessageResponse;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
@ConditionalOnProperty(name = "aarovya.ai.postgres-reads-enabled", havingValue = "true")
public class PostgresAiReadIntegration implements AiReadIntegration {
    private final NamedParameterJdbcTemplate jdbc;
    private final ObjectMapper json;

    public PostgresAiReadIntegration(NamedParameterJdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    @Override
    public List<AiArtifactResponse> findArtifacts(List<Long> authorizedCompletedJobIds) {
        if (authorizedCompletedJobIds.isEmpty()) return List.of();
        return read(() -> jdbc.query("""
                SELECT artifact_id, job_id, artifact_type, content, model_version, language, review_status, created_at
                FROM "aiArtifacts"
                WHERE job_id IN (:jobIds)
                """, Map.of("jobIds", authorizedCompletedJobIds), (row, index) -> new AiArtifactResponse(
                        row.getLong("artifact_id"), row.getLong("job_id"), row.getString("artifact_type"),
                        parse(row.getString("content")), row.getString("model_version"),
                        row.getString("language"), row.getString("review_status"),
                        row.getObject("created_at", OffsetDateTime.class))));
    }

    @Override
    public List<AiStoredMessage> findMessages(Long conversationId) {
        return read(() -> jdbc.query("""
                SELECT message_id, conversation_id, sender_type, message, citations, model_version, created_at
                FROM "aiMessages"
                WHERE conversation_id = :conversationId
                """, Map.of("conversationId", conversationId), (row, index) -> message(row))
                .stream().filter(Objects::nonNull).toList());
    }

    @Override
    public boolean isKnowledgeSourceApproved(Long sourceId) {
        return Boolean.TRUE.equals(read(() -> jdbc.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM "knowledgeSources" WHERE source_id = :sourceId AND review_status = 'APPROVED'
                )
                """, Map.of("sourceId", sourceId), Boolean.class)));
    }

    private AiStoredMessage message(ResultSet row) throws SQLException {
        JsonNode provenance = parse(row.getString("citations"));
        if (provenance == null || !provenance.path("dependencies").isArray()
                || !provenance.path("citations").isArray()) return null;
        Set<String> recordIds = new LinkedHashSet<>();
        Set<String> knowledgeIds = new LinkedHashSet<>();
        for (JsonNode dependency : provenance.path("dependencies")) {
            boolean recordSource = dependency.hasNonNull("recordVersionId");
            boolean knowledgeSource = dependency.hasNonNull("sourceId");
            if (recordSource == knowledgeSource) return null;
            String id = sourceId(dependency.path(recordSource ? "recordVersionId" : "sourceId"));
            if (id == null) return null;
            (recordSource ? recordIds : knowledgeIds).add(id);
        }
        List<AiCitation> citations;
        try {
            citations = json.readerFor(new TypeReference<List<AiCitation>>() {})
                    .without(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                    .readValue(provenance.path("citations"));
        } catch (IOException ex) {
            return null;
        }
        var message = new AiMessageResponse(row.getLong("message_id"), row.getString("sender_type"),
                row.getString("message"), citations, row.getString("model_version"), List.of(),
                row.getObject("created_at", OffsetDateTime.class));
        return new AiStoredMessage(row.getLong("conversation_id"), message,
                new AiSourceDependencies(List.copyOf(recordIds), List.copyOf(knowledgeIds)));
    }

    private String sourceId(JsonNode value) {
        String id = value.asText();
        return (value.isTextual() || value.isIntegralNumber()) && id.matches("[1-9][0-9]{0,18}") ? id : null;
    }

    private JsonNode parse(String value) {
        if (value == null) return null;
        try {
            return json.readTree(value);
        } catch (JsonProcessingException ex) {
            return null;
        }
    }

    private <T> T read(Supplier<T> query) {
        try {
            return query.get();
        } catch (DataAccessException ex) {
            throw AiClient.unavailable();
        }
    }
}
