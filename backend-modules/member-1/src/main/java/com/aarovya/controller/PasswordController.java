package com.aarovya.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.aarovya.dto.ChangePasswordRequest;
import com.aarovya.dto.ForgotPasswordRequest;
import com.aarovya.dto.MessageResponse;
import com.aarovya.dto.ResetPasswordRequest;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.PasswordService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class PasswordController {

	private final PasswordService passwordService;

	public PasswordController(PasswordService passwordService) {

		this.passwordService = passwordService;
	}

	@PostMapping("/forgot-password")
	public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {

		passwordService.forgotPassword(request);

		MessageResponse response = new MessageResponse(
				"If an eligible account exists, " + "a password reset link will be sent");

		return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);
	}

	@PostMapping("/reset-password")
	public ResponseEntity<MessageResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {

		passwordService.resetPassword(request);

		MessageResponse response = new MessageResponse("Password reset successfully");

		return ResponseEntity.ok(response);
	}

	@PostMapping("/change-password")
	@PreAuthorize("isAuthenticated()")
	public ResponseEntity<MessageResponse> changePassword(@AuthenticationPrincipal CustomUserDetails userDetails,
			@Valid @RequestBody ChangePasswordRequest request) {

		passwordService.changePassword(userDetails.getUserId(), request);

		MessageResponse response = new MessageResponse("Password changed successfully. Please log in again");

		return ResponseEntity.ok(response);
	}
}