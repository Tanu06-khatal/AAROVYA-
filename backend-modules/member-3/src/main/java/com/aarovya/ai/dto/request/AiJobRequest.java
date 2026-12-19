package com.aarovya.ai.dto.request;

import com.aarovya.ai.enums.*;

public class AiJobRequest {
    private Long recordVersionId;

    private AiTaskType taskType;

    private String language;

    public AiJobRequest() {
    }

    public AiJobRequest(Long recordVersionId, AiTaskType taskType, String language) {
        this.recordVersionId = recordVersionId;
        this.taskType = taskType;
        this.language = language;
    }

    public Long getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(Long recordVersionId) {
        this.recordVersionId = recordVersionId;
    }

    public AiTaskType getTaskType() {
        return taskType;
    }

    public void setTaskType(AiTaskType taskType) {
        this.taskType = taskType;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }
}
