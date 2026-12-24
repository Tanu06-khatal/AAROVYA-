package com.aarovya.ai.integration;

import java.util.List;
import com.aarovya.ai.dto.internal.AiStoredMessage;
import com.aarovya.ai.dto.response.AiArtifactResponse;

/** Read-only AI-owned data. Return complete source dependencies, including uncited context, for every message. */
public interface AiReadIntegration {
    List<AiArtifactResponse> findArtifacts(List<Long> authorizedCompletedJobIds);
    List<AiStoredMessage> findMessages(Long conversationId);
    boolean isKnowledgeSourceApproved(Long sourceId);
}
