package com.aarovya.record.dto.response;

import org.springframework.core.io.Resource;

public class RecordDownload {

    private final RecordVersionResponse metadata;
    private final Resource resource;

    public RecordDownload(RecordVersionResponse metadata, Resource resource) {
        this.metadata = metadata;
        this.resource = resource;
    }

    public RecordVersionResponse getMetadata() {
        return metadata;
    }

    public Resource getResource() {
        return resource;
    }
}
