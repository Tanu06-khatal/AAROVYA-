package com.aarovya.dto;

public class RegisterResponse {

	private Long userId;
	private Long patientId;
	private String fullName;
	private String email;
	private String roleName;
	private boolean emailVerified;
	private String message;

	public RegisterResponse() {
	}

	public RegisterResponse(Long userId, Long patientId, String fullName, String email, String roleName,
			boolean emailVerified, String message) {

		this.userId = userId;
		this.patientId = patientId;
		this.fullName = fullName;
		this.email = email;
		this.roleName = roleName;
		this.emailVerified = emailVerified;
		this.message = message;
	}

	public Long getUserId() {
		return userId;
	}

	public Long getPatientId() {
		return patientId;
	}

	public String getFullName() {
		return fullName;
	}

	public String getEmail() {
		return email;
	}

	public String getRoleName() {
		return roleName;
	}

	public boolean isEmailVerified() {
		return emailVerified;
	}

	public String getMessage() {
		return message;
	}
}