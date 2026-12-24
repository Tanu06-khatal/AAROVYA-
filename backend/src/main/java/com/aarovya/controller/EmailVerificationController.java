package com.aarovya.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.aarovya.dto.MessageResponse;
import com.aarovya.dto.VerifyEmailRequest;
import com.aarovya.services.EmailVerificationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class EmailVerificationController {

	private final EmailVerificationService emailVerificationService;

	public EmailVerificationController(EmailVerificationService emailVerificationService) {

		this.emailVerificationService = emailVerificationService;
	}

	@PostMapping("/verify-email")
	public ResponseEntity<MessageResponse> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {

		emailVerificationService.verifyEmail(request);

		MessageResponse response = new MessageResponse("Email verified successfully");

		return ResponseEntity.ok(response);
	}
}