
package com.aarovya.entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "record_verifications")

public class RecordVerification {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long verificationId;

	@NotBlank(message = "Verification status is required")
	@Size(max = 30)
	@Column(nullable = false, length = 30)
	private String verificationStatus = "PENDING";

	@NotBlank(message = "Verifier role is required")
	@Size(max = 30)
	@Column(nullable = false, length = 30)
	private String verifiedByRole;

	@NotNull(message = "Verifier user ID is required")
	@Positive(message = "Verifier user ID must be positive")
	@Column(nullable = false)
	private Long verifiedByUserId;

	@Size(max = 1000)
	@Column(length = 1000)
	private String remarks;

	public Long getVerificationId() {
		return verificationId;
	}

	public void setVerificationId(Long verificationId) {
		this.verificationId = verificationId;
	}

	public String getVerificationStatus() {
		return verificationStatus;
	}

	public void setVerificationStatus(String verificationStatus) {
		this.verificationStatus = verificationStatus;
	}

	public String getVerifiedByRole() {
		return verifiedByRole;
	}

	public void setVerifiedByRole(String verifiedByRole) {
		this.verifiedByRole = verifiedByRole;
	}

	public Long getVerifiedByUserId() {
		return verifiedByUserId;
	}

	public void setVerifiedByUserId(Long verifiedByUserId) {
		this.verifiedByUserId = verifiedByUserId;
	}

	public String getRemarks() {
		return remarks;
	}

	public void setRemarks(String remarks) {
		this.remarks = remarks;
	}

	public LocalDateTime getVerifiedAt() {
		return verifiedAt;
	}

	public void setVerifiedAt(LocalDateTime verifiedAt) {
		this.verifiedAt = verifiedAt;
	}

	public MedicalRecord getMedicalRecord() {
		return medicalRecord;
	}

	public void setMedicalRecord(MedicalRecord medicalRecord) {
		this.medicalRecord = medicalRecord;
	}

	private LocalDateTime verifiedAt;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "medical_record_id", nullable = false)
	private MedicalRecord medicalRecord;

	@PrePersist
	protected void onCreate() {
		if (!"PENDING".equals(verificationStatus)) {
			verifiedAt = LocalDateTime.now();
		}
	}

	@PreUpdate
	protected void onUpdate() {
		if (!"PENDING".equals(verificationStatus) && verifiedAt == null) {
			verifiedAt = LocalDateTime.now();
		}
	}
}
