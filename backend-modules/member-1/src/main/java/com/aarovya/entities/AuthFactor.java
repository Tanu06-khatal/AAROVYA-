package com.aarovya.entities;

import java.time.OffsetDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

@Entity
@Table(name = "\"authFactors\"")
public class AuthFactor {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "factor_id")
	private Long factorId;

	@JsonIgnore
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(name = "factor_type", nullable = false, length = 30)
	private String factorType;

	@JsonIgnore
	@Column(name = "secret_encrypted", columnDefinition = "TEXT")
	private String secretEncrypted;

	@JsonIgnore
	@Column(name = "challenge_hash", columnDefinition = "TEXT")
	private String challengeHash;

	@Column(name = "expires_at")
	private OffsetDateTime expiresAt;

	@Column(name = "verified_at")
	private OffsetDateTime verifiedAt;

	@Column(name = "status", nullable = false, length = 20)
	private String status = "PENDING";

	@Column(name = "failed_attempts", nullable = false)
	private Integer failedAttempts = 0;
	
	public AuthFactor() {
	}

	public Long getFactorId() {
		return factorId;
	}

	public void setFactorId(Long factorId) {
		this.factorId = factorId;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	public String getFactorType() {
		return factorType;
	}

	public void setFactorType(String factorType) {
		this.factorType = factorType;
	}

	public String getSecretEncrypted() {
		return secretEncrypted;
	}

	public void setSecretEncrypted(String secretEncrypted) {
		this.secretEncrypted = secretEncrypted;
	}

	public String getChallengeHash() {
		return challengeHash;
	}

	public void setChallengeHash(String challengeHash) {
		this.challengeHash = challengeHash;
	}

	public OffsetDateTime getExpiresAt() {
		return expiresAt;
	}

	public void setExpiresAt(OffsetDateTime expiresAt) {
		this.expiresAt = expiresAt;
	}

	public OffsetDateTime getVerifiedAt() {
		return verifiedAt;
	}

	public void setVerifiedAt(OffsetDateTime verifiedAt) {
		this.verifiedAt = verifiedAt;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}
	
	public Integer getFailedAttempts() {
	    return failedAttempts;
	}

	public void setFailedAttempts(Integer failedAttempts) {
	    this.failedAttempts = failedAttempts;
	}
	
}