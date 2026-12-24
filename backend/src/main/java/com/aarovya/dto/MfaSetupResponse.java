package com.aarovya.dto;

import java.time.OffsetDateTime;

public class MfaSetupResponse {

	private Long challengeId;
	private String factorType;
	private String message;
	private OffsetDateTime expiresAt;

	public MfaSetupResponse() {
	}

	public MfaSetupResponse(Long challengeId, String factorType, String message, OffsetDateTime expiresAt) {

		this.challengeId = challengeId;
		this.factorType = factorType;
		this.message = message;
		this.expiresAt = expiresAt;
	}

	public Long getChallengeId() {
		return challengeId;
	}

	public void setChallengeId(Long challengeId) {
		this.challengeId = challengeId;
	}

	public String getFactorType() {
		return factorType;
	}

	public void setFactorType(String factorType) {
		this.factorType = factorType;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public OffsetDateTime getExpiresAt() {
		return expiresAt;
	}

	public void setExpiresAt(OffsetDateTime expiresAt) {
		this.expiresAt = expiresAt;
	}
}