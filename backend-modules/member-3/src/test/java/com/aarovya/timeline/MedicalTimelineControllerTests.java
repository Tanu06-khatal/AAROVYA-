package com.aarovya.timeline;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.aarovya.record.controller.RecordExceptionHandler;
import com.aarovya.record.exception.RecordException;
import com.aarovya.timeline.controller.MedicalTimelineController;
import com.aarovya.timeline.dto.response.TimelineResponse;
import com.aarovya.timeline.service.MedicalTimelineService;

/** Isolated controller contract tests; the real security chain is tested in the foundation suite. */
class MedicalTimelineControllerTests {

    private MedicalTimelineService service;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        service = mock(MedicalTimelineService.class);
        mvc = MockMvcBuilders.standaloneSetup(new MedicalTimelineController(service))
                .setControllerAdvice(new RecordExceptionHandler()).build();
    }

    @Test
    void returnsPaginatedTimelineWithDefaultParameters() throws Exception {
        OffsetDateTime date = OffsetDateTime.parse("2026-12-01T00:00:00Z");
        TimelineResponse event = new TimelineResponse(9L, 1L, 5L, "RECORD_UPLOADED", "Synthetic report", null,
                date, date, date);
        when(service.getTimeline(eq(1L), isNull(), isNull(), eq(0), eq(20), anyString()))
                .thenReturn(new PageImpl<>(List.of(event), PageRequest.of(0, 20), 1));

        mvc.perform(get("/api/v1/patients/1/timeline"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].timelineId").value(9))
                .andExpect(jsonPath("$.data[0].recordId").value(5))
                .andExpect(jsonPath("$.data[0].eventType").value("RECORD_UPLOADED"))
                .andExpect(jsonPath("$.meta.page").value(0))
                .andExpect(jsonPath("$.meta.size").value(20))
                .andExpect(jsonPath("$.meta.total").value(1))
                .andExpect(jsonPath("$.meta.requestId").isString());
    }

    @Test
    void bindsDateFiltersAndPagination() throws Exception {
        LocalDate from = LocalDate.of(2026, 12, 1);
        LocalDate to = LocalDate.of(2026, 12, 31);
        when(service.getTimeline(eq(1L), eq(from), eq(to), eq(1), eq(5), anyString()))
                .thenReturn(Page.empty(PageRequest.of(1, 5)));

        mvc.perform(get("/api/v1/patients/1/timeline").param("from", "2026-12-01").param("to", "2026-12-31")
                .param("page", "1").param("size", "5"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.meta.page").value(1)).andExpect(jsonPath("$.meta.total").value(0));
        verify(service).getTimeline(eq(1L), eq(from), eq(to), eq(1), eq(5), anyString());
    }

    @Test
    void invalidDateReturnsSharedErrorEnvelope() throws Exception {
        mvc.perform(get("/api/v1/patients/1/timeline").param("from", "bad-date"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_INPUT"))
                .andExpect(jsonPath("$.requestId").isString());
        verifyNoInteractions(service);
    }

    @Test
    void authorizationDenialReturns403() throws Exception {
        when(service.getTimeline(eq(2L), isNull(), isNull(), eq(0), eq(20), anyString()))
                .thenThrow(new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied."));
        mvc.perform(get("/api/v1/patients/2/timeline"))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("ACCESS_DENIED"))
                .andExpect(jsonPath("$.data").doesNotExist());
    }
}
