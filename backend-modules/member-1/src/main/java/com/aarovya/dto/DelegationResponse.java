package com.aarovya.dto;

import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.Set;

import com.aarovya.entities.Delegation;

public class DelegationResponse {

    private Long delegationId;
    private Long patientProfileId;
    private Long delegateId;
    private Set<String> permissions;
    private OffsetDateTime validFrom;
    private OffsetDateTime expiresAt;
    private OffsetDateTime revokedAt;
    private Long createdBy;
    private String status;

    public DelegationResponse(Delegation delegation) {

        this.delegationId = delegation.getDelegationId();

        this.patientProfileId = delegation.getPatientProfile()
                .getPatientProfileId();

        this.delegateId = delegation.getDelegate().getUserId();

        this.permissions =
                new HashSet<>(delegation.getPermissions());

        this.validFrom = delegation.getValidFrom();
        this.expiresAt = delegation.getExpiresAt();
        this.revokedAt = delegation.getRevokedAt();
        this.createdBy = delegation.getCreatedBy().getUserId();
        this.status = delegation.getStatus();

        if ("ACTIVE".equals(this.status)
                && !this.expiresAt.isAfter(OffsetDateTime.now())) {

            this.status = "EXPIRED";
        }
    }

    public Long getDelegationId() {
        return delegationId;
    }

    public Long getPatientProfileId() {
        return patientProfileId;
    }

    public Long getDelegateId() {
        return delegateId;
    }

    public Set<String> getPermissions() {
        return permissions;
    }

    public OffsetDateTime getValidFrom() {
        return validFrom;
    }

    public OffsetDateTime getExpiresAt() {
        return expiresAt;
    }

    public OffsetDateTime getRevokedAt() {
        return revokedAt;
    }

    public Long getCreatedBy() {
        return createdBy;
    }

    public String getStatus() {
		return status;
	}
}