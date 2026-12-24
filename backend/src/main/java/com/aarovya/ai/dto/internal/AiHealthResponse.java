package com.aarovya.ai.dto.internal;


public class AiHealthResponse {
    private String status;

    private String database;

    private Boolean embeddingReady;

    public AiHealthResponse() {
    }

    public AiHealthResponse(String status, String database, Boolean embeddingReady) {
        this.status = status;
        this.database = database;
        this.embeddingReady = embeddingReady;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDatabase() {
        return database;
    }

    public void setDatabase(String database) {
        this.database = database;
    }

    public Boolean getEmbeddingReady() {
        return embeddingReady;
    }

    public void setEmbeddingReady(Boolean embeddingReady) {
        this.embeddingReady = embeddingReady;
    }
}
