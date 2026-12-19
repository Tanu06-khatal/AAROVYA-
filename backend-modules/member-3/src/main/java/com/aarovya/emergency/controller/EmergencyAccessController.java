package com.aarovya.emergency.controller;

import java.util.Map;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.web.ApiResponses;
import com.aarovya.emergency.dto.request.EmergencyAccessRequestDto;
import com.aarovya.emergency.dto.request.EmergencyDecisionRequest;
import com.aarovya.emergency.dto.request.EmergencyReviewRequest;
import com.aarovya.emergency.service.EmergencyAccessService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class EmergencyAccessController {

    private final EmergencyAccessService service;

    public EmergencyAccessController(EmergencyAccessService service) {
        this.service = service;
    }

    @PostMapping("/emergency-access/requests")
    public ResponseEntity<Map<String, Object>> requestAccess(@Valid @RequestBody EmergencyAccessRequestDto input,
            HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.status(HttpStatus.CREATED).cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.requestAccess(input, requestId), requestId));
    }

    @PostMapping("/emergency-access/requests/{id}/authorize")
    public ResponseEntity<Map<String, Object>> authorizeRequest(@PathVariable Long id,
            @Valid @RequestBody EmergencyDecisionRequest input, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.authorizeRequest(id, input, requestId), requestId));
    }

    @GetMapping("/emergency-access/grants/{id}/profile")
    public ResponseEntity<Map<String, Object>> getGrantedProfile(@PathVariable Long id, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.getGrantedProfile(id, requestId), requestId));
    }

    @GetMapping("/patients/{id}/emergency-access-history")
    public ResponseEntity<Map<String, Object>> getAccessHistory(@PathVariable Long id,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.pageResponse(service.getAccessHistory(id, page, size, requestId), requestId));
    }

    @PostMapping("/emergency-access/{id}/reviews")
    public ResponseEntity<Map<String, Object>> reviewGrant(@PathVariable Long id,
            @Valid @RequestBody EmergencyReviewRequest input, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.reviewGrant(id, input, requestId), requestId));
    }
}
