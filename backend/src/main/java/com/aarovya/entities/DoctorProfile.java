package com.aarovya.entities;

import java.math.BigDecimal;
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

@Entity(name = "IdentityDoctorProfile")
@Table(name = "\"doctorProfiles\"")
public class DoctorProfile {

	public DoctorProfile() {

	}
	
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "doctor_id")
    private Long doctorProfileId;

    @Column(name = "specialization", nullable = false, length = 100)
    private String specialization;

    @Column(name = "qualification", nullable = false, length = 200)
    private String qualification;

    @Column(name = "registration_number", nullable = false, unique = true, length = 100)
    private String medicalRegistrationNumber;
    
    @Column(name = "experience_years", nullable = false)
    private Integer yearsOfExperience;

    @Column(name = "verification_status", nullable = false, length = 20)
    private String verificationStatus = "PENDING";


    @Column(name = "consultation_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal consultationFee = BigDecimal.ZERO;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

	    public BigDecimal getConsultationFee() {
        return consultationFee;
    }

    public void setConsultationFee(BigDecimal consultationFee) {
        this.consultationFee = consultationFee;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public Long getDoctorProfileId() {
		return doctorProfileId;
	}

	public void setDoctorProfileId(Long doctorProfileId) {
		this.doctorProfileId = doctorProfileId;
	}

	public String getSpecialization() {
		return specialization;
	}

	public void setSpecialization(String specialization) {
		this.specialization = specialization;
	}

	public String getQualification() {
		return qualification;
	}

	public void setQualification(String qualification) {
		this.qualification = qualification;
	}

	public String getMedicalRegistrationNumber() {
		return medicalRegistrationNumber;
	}

	public void setMedicalRegistrationNumber(String medicalRegistrationNumber) {
		this.medicalRegistrationNumber = medicalRegistrationNumber;
	}

	public Integer getYearsOfExperience() {
		return yearsOfExperience;
	}

	public void setYearsOfExperience(Integer yearsOfExperience) {
		this.yearsOfExperience = yearsOfExperience;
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

	@Override
	public String toString() {
		return "DoctorProfile [doctorProfileId=" + doctorProfileId + ", specialization=" + specialization
				+ ", qualification=" + qualification + ", medicalRegistrationNumber=" + medicalRegistrationNumber
				+ ", yearsOfExperience=" + yearsOfExperience + ", verified=" + verificationStatus  +  "]";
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
