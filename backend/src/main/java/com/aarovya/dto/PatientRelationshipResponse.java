package com.aarovya.dto;

import java.time.OffsetDateTime;
import java.time.LocalDate;

import com.aarovya.entities.PatientRelationship;

public class PatientRelationshipResponse {

	private Long relationshipId;
	private Long patientProfileId;
	private Long guardianId;
	private String patientFullName;
	private LocalDate dateOfBirth;
	private String relationshipType;
	private String status;
	private Long verifiedBy;
	private OffsetDateTime verifiedAt;
	private OffsetDateTime createdAt;

	public PatientRelationshipResponse(PatientRelationship relationship) {

		this.relationshipId = relationship.getRelationshipId();

		this.patientProfileId = relationship.getPatientProfile().getPatientProfileId();
		this.patientFullName = relationship.getPatientProfile().getFullName();
		this.dateOfBirth = relationship.getPatientProfile().getDateOfBirth();

		this.guardianId = relationship.getGuardian().getUserId();

		this.relationshipType = relationship.getRelationshipType();
		this.status = relationship.getStatus();

		if (relationship.getVerifiedBy() != null) {

			this.verifiedBy = relationship.getVerifiedBy().getUserId();
		}

		this.verifiedAt = relationship.getVerifiedAt();
		this.createdAt = relationship.getCreatedAt();
	}

	public Long getRelationshipId() {
		return relationshipId;
	}

	public Long getPatientProfileId() {
		return patientProfileId;
	}

	public String getPatientFullName() { return patientFullName; }
	public LocalDate getDateOfBirth() { return dateOfBirth; }

	public Long getGuardianId() {
		return guardianId;
	}

	public String getRelationshipType() {
		return relationshipType;
	}

	public String getStatus() {
		return status;
	}

	public Long getVerifiedBy() {
		return verifiedBy;
	}

	public OffsetDateTime getVerifiedAt() {
		return verifiedAt;
	}

	public OffsetDateTime getCreatedAt() {
		return createdAt;
	}
}