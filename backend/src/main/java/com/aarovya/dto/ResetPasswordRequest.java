package com.aarovya.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ResetPasswordRequest {

	@NotBlank(message = "Reset token is required")
	@Size(max = 512, message = "Invalid reset token")
	private String token;

	@NotBlank(message = "New password is required")
	@Size(min = 12, max = 72, message = "Password must contain 12 to 72 characters")
	private String newPassword;

	public ResetPasswordRequest() {
	}

	// Getters and Setters

	public String getToken() {
		return token;
	}

	public void setToken(String token) {
		this.token = token;
	}

	public String getNewPassword() {
		return newPassword;
	}

	public void setNewPassword(String newPassword) {
		this.newPassword = newPassword;
	}
}