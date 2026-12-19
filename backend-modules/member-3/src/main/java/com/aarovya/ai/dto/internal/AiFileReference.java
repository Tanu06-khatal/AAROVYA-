package com.aarovya.ai.dto.internal;


public class AiFileReference {
    private String recordVersionId;

    private String reference;

    public AiFileReference() {
    }

    public AiFileReference(String recordVersionId, String reference) {
        this.recordVersionId = recordVersionId;
        this.reference = reference;
    }

    public String getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(String recordVersionId) {
        this.recordVersionId = recordVersionId;
    }

    public String getReference() {
        return reference;
    }

    public void setReference(String reference) {
        this.reference = reference;
    }
}
