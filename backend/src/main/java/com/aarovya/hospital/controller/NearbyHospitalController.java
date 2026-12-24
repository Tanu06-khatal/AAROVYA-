package com.aarovya.hospital.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.aarovya.hospital.dto.NearbyHospitalRequest;
import com.aarovya.hospital.dto.NearbyHospitalResponse;
import com.aarovya.hospital.service.NearbyHospitalService;

@RestController
@RequestMapping("/api/v1/hospitals")
public class NearbyHospitalController {
    private final NearbyHospitalService service;

    public NearbyHospitalController(NearbyHospitalService service) {
        this.service = service;
    }

    @PostMapping("/nearby")
    public ResponseEntity<List<NearbyHospitalResponse>> nearby(
            @RequestBody NearbyHospitalRequest request,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Authentication is required.");
        }
        return ResponseEntity.ok(service.findNearbyHospitals(request));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleError(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode()).body(Map.of(
                "status", exception.getStatusCode().value(),
                "message", exception.getReason() == null
                        ? "Request failed." : exception.getReason()));
    }
}
