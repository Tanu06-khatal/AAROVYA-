package com.aarovya.record.integration;

import java.time.OffsetDateTime;

/** MedicalTimelineService implements this contract to create record events in the record transaction. */
public interface RecordTimeline {

    // Join the record transaction so a failed timeline write rolls back the upload.
    void recordEvent(Long patientId, Long recordId, Long recordVersionId, String eventType, String title,
            OffsetDateTime eventDate);
}
