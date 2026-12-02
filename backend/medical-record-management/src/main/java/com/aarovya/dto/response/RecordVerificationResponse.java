
package com.aarovya.dto.response;

import java.time.LocalDateTime;



public class RecordVerificationResponse {

    private Long verificationId;

    private String verificationStatus;

    private String verifiedByRole;

    private Long verifiedByUserId;

    private String remarks;

    private Long medicalRecordId;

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

	public Long getMedicalRecordId() {
		return medicalRecordId;
	}

	public void setMedicalRecordId(Long medicalRecordId) {
		this.medicalRecordId = medicalRecordId;
	}

	public LocalDateTime getVerifiedAt() {
		return verifiedAt;
	}

	public void setVerifiedAt(LocalDateTime verifiedAt) {
		this.verifiedAt = verifiedAt;
	}

	private LocalDateTime verifiedAt;
}
