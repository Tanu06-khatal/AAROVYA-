package com.aarovya.dto;

import java.time.OffsetDateTime;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class AuthResponse {

	private String token;
	private String refreshToken;
	private Long userId;
	private String fullName;
	private String email;

	private boolean mfaRequired;
	private Long challengeId;
	private OffsetDateTime challengeExpiresAt;

	public AuthResponse() {
	}

	public AuthResponse(String token, Long userId, String fullName, String email) {

		this.token = token;
		this.userId = userId;
		this.fullName = fullName;
		this.email = email;
		this.mfaRequired = false;
	}

	public AuthResponse(String token, String refreshToken, Long userId, String fullName, String email) {

		this.token = token;
		this.refreshToken = refreshToken;
		this.userId = userId;
		this.fullName = fullName;
		this.email = email;
		this.mfaRequired = false;
	}

	public AuthResponse(Long challengeId, OffsetDateTime challengeExpiresAt) {

		this.mfaRequired = true;
		this.challengeId = challengeId;
		this.challengeExpiresAt = challengeExpiresAt;
	}

	public String getToken() {
		return token;
	}

	public void setToken(String token) {
		this.token = token;
	}

	public String getRefreshToken() {
		return refreshToken;
	}

	public void setRefreshToken(String refreshToken) {
		this.refreshToken = refreshToken;
	}

	public Long getUserId() {
		return userId;
	}

	public void setUserId(Long userId) {
		this.userId = userId;
	}

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String fullName) {
		this.fullName = fullName;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public boolean isMfaRequired() {
		return mfaRequired;
	}

	public void setMfaRequired(boolean mfaRequired) {
		this.mfaRequired = mfaRequired;
	}

	public Long getChallengeId() {
		return challengeId;
	}

	public void setChallengeId(Long challengeId) {
		this.challengeId = challengeId;
	}

	public OffsetDateTime getChallengeExpiresAt() {
		return challengeExpiresAt;
	}

	public void setChallengeExpiresAt(OffsetDateTime challengeExpiresAt) {

		this.challengeExpiresAt = challengeExpiresAt;
	}
}