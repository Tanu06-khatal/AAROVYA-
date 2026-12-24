package com.aarovya.ai;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import com.aarovya.ai.controller.AiGatewayController;
import com.aarovya.ai.dto.response.*;
import com.aarovya.ai.enums.*;
import com.aarovya.ai.service.AiGatewayService;
import com.aarovya.record.controller.RecordExceptionHandler;

class AiGatewayControllerTests {
    private AiGatewayService service;
    private MockMvc mvc;

    @BeforeEach
    void setup() {
        service = mock(AiGatewayService.class);
        mvc = MockMvcBuilders.standaloneSetup(new AiGatewayController(service))
                .setControllerAdvice(new RecordExceptionHandler()).build();
    }

    @Test
    void allSevenContractsUseSpecifiedStatusesAndEnvelope() throws Exception {
        AiJobResponse job = new AiJobResponse(12L, 10L, AiTaskType.EXTRACT, AiJobStatus.QUEUED, null, null, null);
        when(service.createJob(eq(1L), any(), anyString())).thenReturn(job);
        when(service.getJob(eq(12L), anyString())).thenReturn(job);
        when(service.artifacts(eq(1L), eq(0), eq(20), anyString())).thenReturn(new PageImpl<>(List.of()));
        when(service.createConversation(any(), anyString())).thenReturn(
                new AiConversationResponse(3L, 1L, 1L, "Synthetic", "hi", AiConversationStatus.ACTIVE, null));
        when(service.sendMessage(eq(3L), any(), anyString())).thenReturn(
                new AiMessageResponse(9L, "ASSISTANT", "Synthetic response", List.of(), "mock", List.of(), null));
        when(service.history(eq(3L), eq(0), eq(20), anyString())).thenReturn(new PageImpl<>(List.of()));
        mvc.perform(post("/api/v1/records/1/ai-processings").contentType(MediaType.APPLICATION_JSON)
                .content("{\"recordVersionId\":10,\"taskType\":\"EXTRACT\",\"language\":\"en\"}"))
                .andExpect(status().isAccepted()).andExpect(jsonPath("$.data.jobId").value(12))
                .andExpect(jsonPath("$.meta.requestId").isString());
        mvc.perform(get("/api/v1/ai-jobs/12")).andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("QUEUED"));
        mvc.perform(get("/api/v1/records/1/ai-artifacts")).andExpect(status().isOk()).andExpect(jsonPath("$.meta.total").value(0));
        mvc.perform(post("/api/v1/ai-conversations").contentType(MediaType.APPLICATION_JSON)
                .content("{\"patientId\":1,\"title\":\"Synthetic\",\"language\":\"hi\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.data.conversationId").value(3));
        mvc.perform(post("/api/v1/ai-conversations/3/messages").contentType(MediaType.APPLICATION_JSON)
                .content("{\"message\":\"Synthetic\",\"recordVersionIds\":[10]}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.messageId").value(9));
        mvc.perform(get("/api/v1/ai-conversations/3/messages")).andExpect(status().isOk())
                .andExpect(jsonPath("$.meta.total").value(0));
        mvc.perform(delete("/api/v1/ai-conversations/3")).andExpect(status().isNoContent()).andExpect(content().string(""));
        verify(service).archive(eq(3L), anyString());
    }

    @Test
    void unsupportedTaskUsesSharedErrorEnvelope() throws Exception {
        mvc.perform(post("/api/v1/records/1/ai-processings").contentType(MediaType.APPLICATION_JSON)
                .content("{\"recordVersionId\":10,\"taskType\":\"CLASSIFICATION\",\"language\":\"en\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_INPUT"));
        verifyNoInteractions(service);
    }
}
