package com.aarovya.emergency.controller;

import java.util.Map;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.common.web.ApiResponses;
import com.aarovya.emergency.dto.request.QrCreateRequest;
import com.aarovya.emergency.service.EmergencyQrService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class EmergencyQrController {

    private final EmergencyQrService service;

    public EmergencyQrController(EmergencyQrService service) {
        this.service = service;
    }

    @PostMapping("/patients/{id}/emergency-qr")
    public ResponseEntity<Map<String, Object>> createQr(@PathVariable Long id, @Valid @RequestBody QrCreateRequest input,
            HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.status(HttpStatus.CREATED).cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.createQr(id, input, requestId), requestId));
    }

    @PostMapping("/emergency-qr/{id}/revoke")
    public ResponseEntity<Void> revokeQr(@PathVariable Long id, HttpServletRequest request) {
        service.revokeQr(id, ApiResponses.requestId(request));
        return ResponseEntity.noContent().build();
    }
}
