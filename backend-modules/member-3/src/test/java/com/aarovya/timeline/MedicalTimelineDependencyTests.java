package com.aarovya.timeline;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.aarovya.record.exception.RecordException;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.timeline.repository.MedicalTimelineRepository;
import com.aarovya.timeline.service.MedicalTimelineService;

class MedicalTimelineDependencyTests {

    @Test
    void missingSharedAuthorizationPreventsTimelineRead() {
        MedicalTimelineRepository timeline = mock(MedicalTimelineRepository.class);
        MedicalRecordRepository records = mock(MedicalRecordRepository.class);
        RecordVersionRepository versions = mock(RecordVersionRepository.class);
        MedicalTimelineService service = new MedicalTimelineService(timeline, records, versions, Optional.empty());

        RecordException error = assertThrows(RecordException.class,
                () -> service.getTimeline(1L, null, null, 0, 20, "missing-integration"));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, error.getStatus());
        verifyNoInteractions(timeline, records, versions);
    }
}
