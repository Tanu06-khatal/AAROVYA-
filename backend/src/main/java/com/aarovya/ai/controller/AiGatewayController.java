package com.aarovya.ai.controller;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import com.aarovya.ai.dto.request.*;
import com.aarovya.ai.service.AiGatewayService;
import com.aarovya.common.web.ApiResponses;

@RestController
@RequestMapping("/api/v1")
public class AiGatewayController {
    private final AiGatewayService service;

    public AiGatewayController(AiGatewayService service) {
        this.service = service;
    }

    @PostMapping("/records/{id}/ai-processings")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Map<String, Object> createJob(@PathVariable Long id, @RequestBody AiJobRequest body, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ApiResponses.response(service.createJob(id, body, requestId), requestId);
    }

    @GetMapping("/ai-jobs/{id}")
    public Map<String, Object> job(@PathVariable Long id, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ApiResponses.response(service.getJob(id, requestId), requestId);
    }

    @GetMapping("/records/{id}/ai-artifacts")
    public Map<String, Object> artifacts(@PathVariable Long id, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ApiResponses.pageResponse(service.artifacts(id, page, size, requestId), requestId);
    }

    @PostMapping("/ai-conversations")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createConversation(@RequestBody AiConversationRequest body, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ApiResponses.response(service.createConversation(body, requestId), requestId);
    }

    @PostMapping("/ai-conversations/{id}/messages")
    public Map<String, Object> send(@PathVariable Long id, @RequestBody AiMessageRequest body, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ApiResponses.response(service.sendMessage(id, body, requestId), requestId);
    }

    @GetMapping("/ai-conversations/{id}/messages")
    public Map<String, Object> history(@PathVariable Long id, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ApiResponses.pageResponse(service.history(id, page, size, requestId), requestId);
    }

    @DeleteMapping("/ai-conversations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void archive(@PathVariable Long id, HttpServletRequest request) {
        service.archive(id, ApiResponses.requestId(request));
    }
}
