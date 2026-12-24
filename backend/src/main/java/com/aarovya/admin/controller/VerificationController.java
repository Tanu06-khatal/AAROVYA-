package com.aarovya.admin.controller;

import java.util.Map;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.aarovya.admin.dto.request.VerificationDecisionRequest;
import com.aarovya.admin.dto.request.VerificationRequest;
import com.aarovya.admin.enums.VerificationStatus;
import com.aarovya.admin.service.VerificationService;
import com.aarovya.common.web.ApiResponses;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class VerificationController {

    private final VerificationService service;

    public VerificationController(VerificationService service) {
        this.service = service;
    }

    @PostMapping(value = "/verifications", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> submit(@Valid @ModelAttribute VerificationRequest input,
            @RequestPart("evidence") MultipartFile evidence, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.status(HttpStatus.CREATED).cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.submit(input, evidence, requestId), requestId));
    }

    @GetMapping("/admin/verifications")
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) VerificationStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.pageResponse(service.list(status, page, size, requestId), requestId));
    }

    @PostMapping("/admin/verifications/{id}/decision")
    public ResponseEntity<Map<String, Object>> decide(@PathVariable Long id, @Valid @RequestBody VerificationDecisionRequest input,
            HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.decide(id, input, requestId), requestId));
    }
}
