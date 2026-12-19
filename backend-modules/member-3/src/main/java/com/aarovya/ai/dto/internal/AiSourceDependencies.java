package com.aarovya.ai.dto.internal;

import java.util.List;

public class AiSourceDependencies {
    private List<String> recordVersionIds;

    private List<String> knowledgeSourceIds;

    public AiSourceDependencies() {
    }

    public AiSourceDependencies(List<String> recordVersionIds, List<String> knowledgeSourceIds) {
        this.recordVersionIds = recordVersionIds;
        this.knowledgeSourceIds = knowledgeSourceIds;
    }

    public List<String> getRecordVersionIds() {
        return recordVersionIds;
    }

    public void setRecordVersionIds(List<String> recordVersionIds) {
        this.recordVersionIds = recordVersionIds;
    }

    public List<String> getKnowledgeSourceIds() {
        return knowledgeSourceIds;
    }

    public void setKnowledgeSourceIds(List<String> knowledgeSourceIds) {
        this.knowledgeSourceIds = knowledgeSourceIds;
    }
}
