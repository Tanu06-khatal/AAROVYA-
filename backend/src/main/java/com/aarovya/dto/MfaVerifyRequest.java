package com.aarovya.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public class MfaVerifyRequest {

	@NotNull(message = "Challenge ID is required")
	@Positive(message = "Invalid challenge ID")
	private Long challengeId;

	@NotBlank(message = "Verification code is required")
	@Pattern(regexp = "^[0-9]{6}$", message = "Verification code must contain 6 digits")
	private String code;

	public Long getChallengeId() {
		return challengeId;
	}

	public void setChallengeId(Long challengeId) {
		this.challengeId = challengeId;
	}

	public String getCode() {
		return code;
	}

	public void setCode(String code) {
		this.code = code;
	}
}