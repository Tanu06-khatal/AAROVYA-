package com.aarovya.admin.controller;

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

import com.aarovya.admin.dto.request.ComplaintDecisionRequest;
import com.aarovya.admin.dto.request.ComplaintRequest;
import com.aarovya.admin.enums.ComplaintStatus;
import com.aarovya.admin.service.ComplaintService;
import com.aarovya.common.web.ApiResponses;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class ComplaintController {

    private final ComplaintService service;

    public ComplaintController(ComplaintService service) {
        this.service = service;
    }

    @PostMapping("/complaints")
    public ResponseEntity<Map<String, Object>> submit(@Valid @RequestBody ComplaintRequest input, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.status(HttpStatus.CREATED).cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.submit(input, requestId), requestId));
    }

    @GetMapping("/complaints")
    public ResponseEntity<Map<String, Object>> listOwn(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.pageResponse(service.listOwn(page, size, requestId), requestId));
    }

    @GetMapping("/admin/complaints")
    public ResponseEntity<Map<String, Object>> listAdmin(@RequestParam(required = false) ComplaintStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.pageResponse(service.listAdmin(status, page, size, requestId), requestId));
    }

    @PostMapping("/admin/complaints/{id}/decision")
    public ResponseEntity<Map<String, Object>> decide(@PathVariable Long id, @Valid @RequestBody ComplaintDecisionRequest input,
            HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.decide(id, input, requestId), requestId));
    }
}
