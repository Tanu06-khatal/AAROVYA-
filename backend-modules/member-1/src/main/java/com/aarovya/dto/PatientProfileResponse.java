package com.aarovya.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

import com.aarovya.entities.PatientProfile;

public class PatientProfileResponse {

	private Long patientProfileId;
	private Long userId;
	private String fullName;
	private LocalDate dateOfBirth;
	private String gender;
	private String bloodGroup;
	private String address;
	private String preferredLanguage;
	private String status;
	private Integer version;
	private OffsetDateTime createdAt;
	private OffsetDateTime updatedAt;

	public PatientProfileResponse() {
	}

	public PatientProfileResponse(PatientProfile profile) {

		this.patientProfileId = profile.getPatientProfileId();

		if (profile.getUser() != null) {

			this.userId = profile.getUser().getUserId();
		}

		this.fullName = profile.getFullName();
		this.dateOfBirth = profile.getDateOfBirth();
		this.gender = profile.getGender();
		this.bloodGroup = profile.getBloodGroup();
		this.address = profile.getAddress();
		this.preferredLanguage = profile.getPreferredLanguage();
		this.status = profile.getStatus();
		this.version = profile.getVersion();
		this.createdAt = profile.getCreatedAt();
		this.updatedAt = profile.getUpdatedAt();
	}

	public Long getPatientProfileId() {
		return patientProfileId;
	}

	public Long getUserId() {
		return userId;
	}

	public String getFullName() {
		return fullName;
	}

	public LocalDate getDateOfBirth() {
		return dateOfBirth;
	}

	public String getGender() {
		return gender;
	}

	public String getBloodGroup() {
		return bloodGroup;
	}

	public String getAddress() {
		return address;
	}

	public String getPreferredLanguage() {
		return preferredLanguage;
	}

	public String getStatus() {
		return status;
	}

	public Integer getVersion() {
		return version;
	}

	public OffsetDateTime getCreatedAt() {
		return createdAt;
	}

	public OffsetDateTime getUpdatedAt() {
		return updatedAt;
	}
}