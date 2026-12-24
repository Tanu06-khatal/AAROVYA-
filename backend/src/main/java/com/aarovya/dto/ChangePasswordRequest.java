package com.aarovya.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ChangePasswordRequest {

	@NotBlank(message = "Current password is required")
	@Size(max = 72, message = "Invalid current password")
	private String currentPassword;

	@NotBlank(message = "New password is required")
	@Size(min = 12, max = 72, message = "Password must contain 12 to 72 characters")
	private String newPassword;

	public ChangePasswordRequest() {
	}

	// Getters and Setters

	public String getCurrentPassword() {
		return currentPassword;
	}

	public void setCurrentPassword(String currentPassword) {
		this.currentPassword = currentPassword;
	}

	public String getNewPassword() {
		return newPassword;
	}

	public void setNewPassword(String newPassword) {
		this.newPassword = newPassword;
	}
}