package com.aarovya.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.aarovya.dto.AuthResponse;
import com.aarovya.dto.MessageResponse;
import com.aarovya.dto.MfaSetupRequest;
import com.aarovya.dto.MfaSetupResponse;
import com.aarovya.dto.MfaVerifyRequest;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.MfaService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth/mfa")
public class MfaController {

	private final MfaService mfaService;

	public MfaController(MfaService mfaService) {

		this.mfaService = mfaService;
	}

	@org.springframework.web.bind.annotation.GetMapping("/status")
	@PreAuthorize("isAuthenticated()")
	public java.util.Map<String, Object> status(@AuthenticationPrincipal CustomUserDetails userDetails) {
		return java.util.Map.of("enabled", mfaService.isMfaRequiredForUser(userDetails.getUserId()), "factorType", "EMAIL_OTP");
	}

	@PostMapping("/setup")
	@PreAuthorize("isAuthenticated()")
	public ResponseEntity<MfaSetupResponse> setupMfa(@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody MfaSetupRequest request) {

		MfaSetupResponse response = mfaService.setupMfa(userDetails.getUserId(), request);

		return ResponseEntity.ok(response);
	}

	@PostMapping("/setup/verify")
	@PreAuthorize("isAuthenticated()")
	public ResponseEntity<MessageResponse> verifySetup(@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody MfaVerifyRequest request) {

		mfaService.verifySetup(userDetails.getUserId(), request);

		MessageResponse response = new MessageResponse("Multi-factor authentication enabled successfully");

		return ResponseEntity.ok(response);
	}

	@PostMapping("/verify")
	public ResponseEntity<AuthResponse> verifyLogin(@Valid @RequestBody MfaVerifyRequest request) {

		AuthResponse response = mfaService.verifyLogin(request);

		return ResponseEntity.ok(response);
	}
}