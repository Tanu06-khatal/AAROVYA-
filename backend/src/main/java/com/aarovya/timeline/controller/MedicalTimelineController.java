package com.aarovya.timeline.controller;

import java.time.LocalDate;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.web.ApiResponses;
import com.aarovya.timeline.service.MedicalTimelineService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/v1")
public class MedicalTimelineController {

    private final MedicalTimelineService service;

    public MedicalTimelineController(MedicalTimelineService service) {
        this.service = service;
    }

    @GetMapping("/patients/{id}/timeline")
    public Map<String, Object> getTimeline(@PathVariable Long id, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ApiResponses.pageResponse(service.getTimeline(id, from, to, page, size, requestId), requestId);
    }
}
