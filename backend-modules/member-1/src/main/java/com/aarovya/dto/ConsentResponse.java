package com.aarovya.dto;

import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;

import com.aarovya.entities.Consent;

public class ConsentResponse {

	private Long consentId;
	private Long patientProfileId;
	private Long recordId;
	private Long recipientId;
	private Long grantedBy;
	private String purpose;
	private Set<String> permissions;
	private String status;
	private OffsetDateTime grantedAt;
	private OffsetDateTime expiresAt;
	private OffsetDateTime revokedAt;
	private String revokedReason;

	public ConsentResponse() {
	}

	public ConsentResponse(Consent consent) {

		this.consentId = consent.getConsentId();

		this.patientProfileId = consent.getPatientProfile().getPatientProfileId();

		this.recordId = consent.getRecordId();

		this.recipientId = consent.getRecipient().getUserId();

		this.grantedBy = consent.getGrantedBy().getUserId();

		this.purpose = consent.getPurpose();

		this.permissions = new HashSet<>(consent.getPermissions());

		this.status = consent.getStatus();

		this.grantedAt = consent.getGrantedAt();
		this.expiresAt = consent.getExpiresAt();
		this.revokedAt = consent.getRevokedAt();
		this.revokedReason = consent.getRevokedReason();

		if ("ACTIVE".equals(this.status) && this.revokedAt == null && this.expiresAt != null
				&& !this.expiresAt.isAfter(OffsetDateTime.now())) {

			this.status = "EXPIRED";
		}
	}

	public Long getConsentId() {
		return consentId;
	}

	public Long getPatientProfileId() {
		return patientProfileId;
	}

	public Long getRecordId() {
		return recordId;
	}

	public Long getRecipientId() {
		return recipientId;
	}

	public Long getGrantedBy() {
		return grantedBy;
	}

	public String getPurpose() {
		return purpose;
	}

	public Set<String> getPermissions() {
		return permissions;
	}

	public String getStatus() {
		return status;
	}

	public OffsetDateTime getGrantedAt() {
		return grantedAt;
	}

	public OffsetDateTime getExpiresAt() {
		return expiresAt;
	}

	public OffsetDateTime getRevokedAt() {
		return revokedAt;
	}

	public String getRevokedReason() {
		return revokedReason;
	}
	
	public void setRevokedReason(String revokedReason) {
	    this.revokedReason = revokedReason;
	}
}