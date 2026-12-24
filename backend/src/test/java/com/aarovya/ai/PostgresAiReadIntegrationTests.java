package com.aarovya.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import com.aarovya.ai.dto.internal.AiStoredMessage;
import com.aarovya.ai.integration.PostgresAiReadIntegration;
import com.aarovya.record.exception.RecordException;
import com.fasterxml.jackson.databind.ObjectMapper;

class PostgresAiReadIntegrationTests {
    private final NamedParameterJdbcTemplate jdbc = mock(NamedParameterJdbcTemplate.class);
    private final PostgresAiReadIntegration reads = new PostgresAiReadIntegration(jdbc, new ObjectMapper());

    @Test
    void historyKeepsUncitedDependenciesAndWithholdsRowsWithoutCompleteProvenance() throws Exception {
        ResultSet row = mock(ResultSet.class);
        when(row.getString("citations")).thenReturn("""
                {"citations":[{"recordVersionId":"12","chunkId":"55","pageNumber":1,"sourceVersion":null}],
                 "dependencies":[{"recordVersionId":"12"},{"sourceId":"7"},{"recordVersionId":"99"}]}
                """, """
                {"citations":[]}
                """, """
                {"citations":[],"dependencies":[{"recordVersionId":"invalid","sourceId":"7"}]}
                """);
        when(row.getLong("conversation_id")).thenReturn(5L);
        when(jdbc.query(anyString(), anyMap(), ArgumentMatchers.<RowMapper<AiStoredMessage>>any())).thenAnswer(call -> {
            assertEquals(Map.of("conversationId", 5L), call.getArgument(1));
            RowMapper<AiStoredMessage> mapper = call.getArgument(2);
            List<AiStoredMessage> rows = new ArrayList<>();
            for (int index = 0; index < 3; index++) rows.add(mapper.mapRow(row, index));
            return rows;
        });

        var messages = reads.findMessages(5L);
        assertEquals(1, messages.size());
        var stored = messages.getFirst();
        assertEquals(List.of("12", "99"), stored.getSourceDependencies().getRecordVersionIds());
        assertEquals(List.of("7"), stored.getSourceDependencies().getKnowledgeSourceIds());
        assertEquals("55", stored.getMessage().getCitations().getFirst().getChunkId());
    }

    @Test
    void emptyAuthorizedJobsDoNotQueryTheDatabase() {
        assertEquals(List.of(), reads.findArtifacts(List.of()));
        verifyNoInteractions(jdbc);
    }

    @Test
    void unavailableAiDatabaseReturnsServiceUnavailable() {
        when(jdbc.queryForObject(anyString(), anyMap(), eq(Boolean.class)))
                .thenThrow(new DataAccessResourceFailureException("Synthetic failure"));
        assertEquals(503, assertThrows(RecordException.class,
                () -> reads.isKnowledgeSourceApproved(7L)).getStatus().value());
    }
}
