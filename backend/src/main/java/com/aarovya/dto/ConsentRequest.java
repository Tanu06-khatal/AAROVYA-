package com.aarovya.dto;

import java.time.OffsetDateTime;
import java.util.Set;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class ConsentRequest {

	@NotNull(message = "Record ID is required")
	@Positive(message = "Invalid record ID")
	private Long recordId;

	@NotNull(message = "Recipient ID is required")
	@Positive(message = "Invalid recipient ID")
	private Long recipientId;

	@NotBlank(message = "Purpose is required")
	@Size(max = 300)
	private String purpose;

	@NotEmpty(message = "Permissions are required")
	@Size(max = 10)
	private Set<@NotBlank String> permissions;

	@NotNull(message = "Expiration date is required")
	@Future(message = "Expiration date must be in the future")
	private OffsetDateTime expiresAt;

	public Long getRecordId() {
		return recordId;
	}

	public void setRecordId(Long recordId) {
		this.recordId = recordId;
	}

	public Long getRecipientId() {
		return recipientId;
	}

	public void setRecipientId(Long recipientId) {
		this.recipientId = recipientId;
	}

	public String getPurpose() {
		return purpose;
	}

	public void setPurpose(String purpose) {
		this.purpose = purpose;
	}

	public Set<String> getPermissions() {
		return permissions;
	}

	public void setPermissions(Set<String> permissions) {
		this.permissions = permissions;
	}

	public OffsetDateTime getExpiresAt() {
		return expiresAt;
	}

	public void setExpiresAt(OffsetDateTime expiresAt) {
		this.expiresAt = expiresAt;
	}
}