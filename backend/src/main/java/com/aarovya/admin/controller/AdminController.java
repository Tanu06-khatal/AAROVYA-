package com.aarovya.admin.controller;

import java.util.Map;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.admin.dto.request.AccountStatusRequest;
import com.aarovya.admin.enums.AccountStatus;
import com.aarovya.admin.service.AdminService;
import com.aarovya.common.web.ApiResponses;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController("member3AdminController")
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final AdminService service;

    public AdminController(AdminService service) {
        this.service = service;
    }

    @GetMapping("/accounts")
    public ResponseEntity<Map<String, Object>> listAccounts(@RequestParam(required = false) AccountStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.pageResponse(service.listAccounts(status, page, size, requestId), requestId));
    }

    @PatchMapping("/accounts/{id}")
    public ResponseEntity<Map<String, Object>> updateAccount(@PathVariable Long id, @Valid @RequestBody AccountStatusRequest input,
            HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.updateAccount(id, input, requestId), requestId));
    }

    @GetMapping("/audit-events")
    public ResponseEntity<Map<String, Object>> auditEvents(@RequestParam(required = false) String action,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.pageResponse(service.listAuditEvents(action, page, size, requestId), requestId));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard(HttpServletRequest request) {
        String requestId = ApiResponses.requestId(request);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponses.response(service.dashboard(requestId), requestId));
    }
}
