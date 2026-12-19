package com.aarovya.ai.dto.internal;


public class AiCitation {
    private String recordVersionId;

    private String sourceId;

    private Integer pageNumber;

    private String chunkId;

    public AiCitation() {
    }

    public AiCitation(String recordVersionId, String sourceId, Integer pageNumber, String chunkId) {
        this.recordVersionId = recordVersionId;
        this.sourceId = sourceId;
        this.pageNumber = pageNumber;
        this.chunkId = chunkId;
    }

    public String getRecordVersionId() {
        return recordVersionId;
    }

    public void setRecordVersionId(String recordVersionId) {
        this.recordVersionId = recordVersionId;
    }

    public String getSourceId() {
        return sourceId;
    }

    public void setSourceId(String sourceId) {
        this.sourceId = sourceId;
    }

    public Integer getPageNumber() {
        return pageNumber;
    }

    public void setPageNumber(Integer pageNumber) {
        this.pageNumber = pageNumber;
    }

    public String getChunkId() {
        return chunkId;
    }

    public void setChunkId(String chunkId) {
        this.chunkId = chunkId;
    }
}
