package com.aarovya.ai.dto.internal;

import java.util.List;

public class AiInvalidateRequest {
    private List<String> sourceVersionIds;

    private String requestId;

    private String reason;

    public AiInvalidateRequest() {
    }

    public AiInvalidateRequest(List<String> sourceVersionIds, String requestId, String reason) {
        this.sourceVersionIds = sourceVersionIds;
        this.requestId = requestId;
        this.reason = reason;
    }

    public List<String> getSourceVersionIds() {
        return sourceVersionIds;
    }

    public void setSourceVersionIds(List<String> sourceVersionIds) {
        this.sourceVersionIds = sourceVersionIds;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
