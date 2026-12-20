package com.aarovya.entities;

import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "laboratories")
public class LaboratoryProfile {
	
	public LaboratoryProfile() {
    }
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "lab_id")
    private Long laboratoryProfileId;

    @Column(name = "lab_name", nullable = false, length = 200)
    private String laboratoryName;

    @Column(name = "registration_number", nullable = false, unique = true, length = 100)
    private String registrationNumber;

    @Column(name = "address", nullable = false, columnDefinition = "TEXT")
    private String laboratoryAddress;

    @Column(name = "contact_number", nullable = false, length = 20)
    private String contactNumber;

    @Column(name = "verification_status", nullable = false, length = 20)
    private String verificationStatus = "PENDING";

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false, unique = true)
    private User user;

    @Override
	public String toString() {
		return "LaboratoryProfile [laboratoryProfileId=" + laboratoryProfileId + ", laboratoryName=" + laboratoryName
				+ ", registrationNumber=" + registrationNumber + ", laboratoryAddress=" + laboratoryAddress
				+ ", contactNumber=" + contactNumber + ", verified=" + verificationStatus +  "]";
	}

	public Long getLaboratoryProfileId() {
		return laboratoryProfileId;
	}

	public void setLaboratoryProfileId(Long laboratoryProfileId) {
		this.laboratoryProfileId = laboratoryProfileId;
	}

	public String getLaboratoryName() {
		return laboratoryName;
	}

	public void setLaboratoryName(String laboratoryName) {
		this.laboratoryName = laboratoryName;
	}

	public String getRegistrationNumber() {
		return registrationNumber;
	}

	public void setRegistrationNumber(String registrationNumber) {
		this.registrationNumber = registrationNumber;
	}

	public String getLaboratoryAddress() {
		return laboratoryAddress;
	}

	public void setLaboratoryAddress(String laboratoryAddress) {
		this.laboratoryAddress = laboratoryAddress;
	}

	public String getContactNumber() {
		return contactNumber;
	}

	public void setContactNumber(String contactNumber) {
		this.contactNumber = contactNumber;
	}

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public boolean isVerified() {
		return "APPROVED".equals(verificationStatus);
	}

	public void setVerified(boolean verified) {
		setVerificationStatus(verified ? "APPROVED" : "PENDING");
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setVerificationStatus(String verificationStatus) {

        if (!"PENDING".equals(verificationStatus)
                && !"APPROVED".equals(verificationStatus)
                && !"REJECTED".equals(verificationStatus)) {

            throw new IllegalArgumentException(
                "Invalid verification status"
            );
        }

        this.verificationStatus = verificationStatus;
    }
}
