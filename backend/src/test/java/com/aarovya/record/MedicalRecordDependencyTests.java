package com.aarovya.record;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordIntegration;
import com.aarovya.record.integration.RecordTimeline;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.record.service.MedicalRecordService;
import com.aarovya.record.storage.PrivateFileStorage;

class MedicalRecordDependencyTests {

    private final MedicalRecordRepository records = mock(MedicalRecordRepository.class);
    private final RecordVersionRepository versions = mock(RecordVersionRepository.class);
    private final PrivateFileStorage storage = mock(PrivateFileStorage.class);

    @Test
    void missingSharedServicesDenyRecordAccessBeforeDatabaseLookup() {
        MedicalRecordService service = new MedicalRecordService(records, versions, storage, Optional.empty(),
                Optional.empty(), Optional.empty());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE,
                assertThrows(RecordException.class, () -> service.getRecord(1L, "test")).getStatus());
        verifyNoInteractions(records, versions, storage);
    }

    @Test
    void missingTimelinePreventsFileStorage() {
        MedicalRecordService service = uploadService(Optional.empty());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE,
                assertThrows(RecordException.class, () -> service.uploadRecord(1L, validRequest(), null, "test")).getStatus());
        verifyNoInteractions(records, versions, storage);
    }

    @Test
    void missingMalwareScannerPreventsFileStorage() {
        MedicalRecordService service = uploadService(Optional.of(mock(RecordTimeline.class)));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE,
                assertThrows(RecordException.class, () -> service.uploadRecord(1L, validRequest(), null, "test")).getStatus());
        verifyNoInteractions(records, versions, storage);
    }

    private com.aarovya.record.dto.request.RecordUploadRequest validRequest() {
        return new com.aarovya.record.dto.request.RecordUploadRequest("Synthetic", "LAB_REPORT",
                null, java.time.LocalDate.now(), "PATIENT_UPLOAD");
    }

    private MedicalRecordService uploadService(Optional<RecordTimeline> timeline) {
        RecordIntegration integration = mock(RecordIntegration.class);
        when(integration.currentUserId()).thenReturn(1L);
        when(integration.mayAccessPatient(1L, 1L, RecordPermission.UPLOAD)).thenReturn(true);
        return new MedicalRecordService(records, versions, storage, Optional.of(integration), timeline, Optional.empty());
    }
}
