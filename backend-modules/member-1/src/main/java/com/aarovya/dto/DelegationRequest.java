package com.aarovya.dto;

import java.time.OffsetDateTime;
import java.util.Set;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class DelegationRequest {

	@NotNull(message = "Delegate ID is required")
	@Positive(message = "Delegate ID must be positive")
	private Long delegateId;

	@NotEmpty(message = "At least one permission is required")
	@Size(max = 10, message = "Maximum 10 permissions are allowed")
	private Set<@NotBlank String> permissions;

	@NotNull(message = "Valid from date is required")
	private OffsetDateTime validFrom;

	@NotNull(message = "Expiration date is required")
	@Future(message = "Expiration date must be in the future")
	private OffsetDateTime expiresAt;

	public Long getDelegateId() {
		return delegateId;
	}

	public void setDelegateId(Long delegateId) {
		this.delegateId = delegateId;
	}

	public Set<String> getPermissions() {
		return permissions;
	}

	public void setPermissions(Set<String> permissions) {
		this.permissions = permissions;
	}

	public OffsetDateTime getValidFrom() {
		return validFrom;
	}

	public void setValidFrom(OffsetDateTime validFrom) {
		this.validFrom = validFrom;
	}

	public OffsetDateTime getExpiresAt() {
		return expiresAt;
	}

	public void setExpiresAt(OffsetDateTime expiresAt) {
		this.expiresAt = expiresAt;
	}
}