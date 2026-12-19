package com.aarovya.record;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.aarovya.record.controller.MedicalRecordController;
import com.aarovya.record.controller.RecordExceptionHandler;
import com.aarovya.record.dto.response.RecordConsentResponse;
import com.aarovya.record.dto.response.RecordDownload;
import com.aarovya.record.dto.response.RecordResponse;
import com.aarovya.record.dto.response.RecordVersionResponse;
import com.aarovya.record.enums.AuthenticityStatus;
import com.aarovya.record.service.MedicalRecordService;

/** Isolated controller contract tests. The application security chain is tested separately. */
class MedicalRecordControllerTests {

    private MedicalRecordService service;
    private MockMvc mvc;
    private RecordResponse record;
    private RecordVersionResponse version;
    private byte[] pdf;

    @BeforeEach
    void setUp() {
        service = mock(MedicalRecordService.class);
        mvc = MockMvcBuilders.standaloneSetup(new MedicalRecordController(service))
                .setControllerAdvice(new RecordExceptionHandler()).build();
        record = new RecordResponse();
        record.setRecordId(5L);
        record.setTitle("Synthetic record");
        version = new RecordVersionResponse();
        version.setRecordVersionId(7L);
        version.setRecordId(5L);
        version.setVersionNumber(1);
        version.setFileName("synthetic.pdf");
        version.setFileType("application/pdf");
        pdf = "%PDF-1.7\nSynthetic".getBytes(StandardCharsets.UTF_8);
        version.setFileSize((long) pdf.length);
    }

    @Test
    void uploadUsesMultipartFieldsAndReturns201() throws Exception {
        when(service.uploadRecord(eq(1L), any(), any(), anyString())).thenReturn(record);
        mvc.perform(multipart("/api/v1/patients/1/records").file(file())
                .param("title", "Synthetic record").param("recordType", "LAB_REPORT")
                .param("recordDate", "2026-12-01").param("source", "PATIENT_UPLOAD"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.data.recordId").value(5))
                .andExpect(jsonPath("$.meta.requestId").isString());
        verify(service).uploadRecord(eq(1L), argThat(input -> LocalDate.of(2026, 12, 1).equals(input.getRecordDate())),
                any(), anyString());
    }

    @Test
    void uploadRejectsMissingMetadata() throws Exception {
        mvc.perform(multipart("/api/v1/patients/1/records").file(file()))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_INPUT"))
                .andExpect(jsonPath("$.fieldErrors.title").exists());
        verifyNoInteractions(service);
    }

    @Test
    void listRecordsReturnsAuthorizedPageEnvelope() throws Exception {
        when(service.listRecords(eq(1L), eq("LAB_REPORT"), eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(record), PageRequest.of(0, 20), 1));
        mvc.perform(get("/api/v1/patients/1/records").param("recordType", "LAB_REPORT"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data[0].recordId").value(5))
                .andExpect(jsonPath("$.meta.total").value(1));
    }

    @Test
    void recordDetailsReturnSafeDto() throws Exception {
        when(service.getRecord(eq(5L), anyString())).thenReturn(record);
        mvc.perform(get("/api/v1/records/5")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.recordId").value(5)).andExpect(jsonPath("$.data.storageKey").doesNotExist());
    }

    @Test
    void listVersionsUsesPageEnvelopeWithoutStorageKey() throws Exception {
        when(service.listVersions(eq(5L), eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(version), PageRequest.of(0, 20), 1));
        mvc.perform(get("/api/v1/records/5/versions")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].recordVersionId").value(7))
                .andExpect(jsonPath("$.data[0].storageKey").doesNotExist());
    }

    @Test
    void newVersionReturns201() throws Exception {
        when(service.uploadVersion(eq(5L), any(), anyString())).thenReturn(version);
        mvc.perform(multipart("/api/v1/records/5/versions").file(file())).andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.recordVersionId").value(7));
    }

    @Test
    void downloadReturnsPrivateBinaryAttachment() throws Exception {
        when(service.downloadVersion(eq(7L), anyString())).thenReturn(new RecordDownload(version, new ByteArrayResource(pdf)));
        mvc.perform(get("/api/v1/record-versions/7/download")).andExpect(status().isOk())
                .andExpect(content().contentType("application/pdf")).andExpect(content().bytes(pdf))
                .andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().exists("Content-Disposition"));
    }

    @Test
    void shareReturnsConsentDtoAnd201() throws Exception {
        RecordConsentResponse consent = new RecordConsentResponse();
        consent.setConsentId(8L);
        when(service.shareRecord(eq(5L), any(), anyString())).thenReturn(consent);
        String body = "{\"recipientId\":2,\"purpose\":\"Synthetic\",\"permissions\":{\"read\":true},\"expiresAt\":\""
                + OffsetDateTime.now().plusHours(1) + "\"}";
        mvc.perform(post("/api/v1/records/5/share").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.data.consentId").value(8));
    }

    @Test
    void authenticityReviewReturnsUpdatedVersionDto() throws Exception {
        version.setAuthenticityStatus(AuthenticityStatus.VERIFIED);
        when(service.reviewAuthenticity(eq(5L), any(), anyString())).thenReturn(version);
        mvc.perform(post("/api/v1/records/5/authenticity-reviews").contentType(MediaType.APPLICATION_JSON)
                .content("{\"recordVersionId\":7,\"decision\":\"VERIFIED\",\"reason\":\"Synthetic review\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.authenticityStatus").value("VERIFIED"));
    }

    private MockMultipartFile file() {
        return new MockMultipartFile("file", "synthetic.pdf", "application/pdf", pdf);
    }
}
