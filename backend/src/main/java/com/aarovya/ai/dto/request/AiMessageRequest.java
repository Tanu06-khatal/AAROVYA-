package com.aarovya.ai.dto.request;

import java.util.List;

public class AiMessageRequest {
    private String message;

    private List<Long> recordVersionIds;

    public AiMessageRequest() {
    }

    public AiMessageRequest(String message, List<Long> recordVersionIds) {
        this.message = message;
        this.recordVersionIds = recordVersionIds;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<Long> getRecordVersionIds() {
        return recordVersionIds;
    }

    public void setRecordVersionIds(List<Long> recordVersionIds) {
        this.recordVersionIds = recordVersionIds;
    }
}
