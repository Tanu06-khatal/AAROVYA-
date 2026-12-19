package com.aarovya.ai.dto.internal;

import java.util.List;

public class AiSourceManifest {
    private String patientId;

    private List<String> recordVersionIds;

    private String expiresAt;

    private String requestId;

    private String audience;

    private String binding;

    private List<AiFileReference> fileReferences;

    private String signature;

    public AiSourceManifest() {
    }

    public AiSourceManifest(String patientId, List<String> recordVersionIds, String expiresAt, String requestId, String audience, String binding, List<AiFileReference> fileReferences, String signature) {
        this.patientId = patientId;
        this.recordVersionIds = recordVersionIds;
        this.expiresAt = expiresAt;
        this.requestId = requestId;
        this.audience = audience;
        this.binding = binding;
        this.fileReferences = fileReferences;
        this.signature = signature;
    }

    public String getPatientId() {
        return patientId;
    }

    public void setPatientId(String patientId) {
        this.patientId = patientId;
    }

    public List<String> getRecordVersionIds() {
        return recordVersionIds;
    }

    public void setRecordVersionIds(List<String> recordVersionIds) {
        this.recordVersionIds = recordVersionIds;
    }

    public String getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(String expiresAt) {
        this.expiresAt = expiresAt;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }

    public String getAudience() {
        return audience;
    }

    public void setAudience(String audience) {
        this.audience = audience;
    }

    public String getBinding() {
        return binding;
    }

    public void setBinding(String binding) {
        this.binding = binding;
    }

    public List<AiFileReference> getFileReferences() {
        return fileReferences;
    }

    public void setFileReferences(List<AiFileReference> fileReferences) {
        this.fileReferences = fileReferences;
    }

    public String getSignature() {
        return signature;
    }

    public void setSignature(String signature) {
        this.signature = signature;
    }
}
