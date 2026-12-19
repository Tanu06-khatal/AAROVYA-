package com.aarovya.ai.dto.internal;


public class AiInvalidateResponse {
    private String operationId;

    private String status;

    public AiInvalidateResponse() {
    }

    public AiInvalidateResponse(String operationId, String status) {
        this.operationId = operationId;
        this.status = status;
    }

    public String getOperationId() {
        return operationId;
    }

    public void setOperationId(String operationId) {
        this.operationId = operationId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
