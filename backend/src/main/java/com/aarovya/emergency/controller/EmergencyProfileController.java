package com.aarovya.emergency.controller;

import java.util.Map;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.web.ApiResponses;
import com.aarovya.emergency.dto.request.EmergencyProfileRequest;
import com.aarovya.emergency.service.EmergencyProfileService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/patients/{id}/emergency-profile")
public class EmergencyProfileController {

    private final EmergencyProfileService service;

    public EmergencyProfileController(EmergencyProfileService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile(@PathVariable Long id, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.getProfile(id, requestId), requestId));
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> saveProfile(@PathVariable Long id,
            @Valid @RequestBody EmergencyProfileRequest input, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.saveProfile(id, input, requestId), requestId));
    }
}
