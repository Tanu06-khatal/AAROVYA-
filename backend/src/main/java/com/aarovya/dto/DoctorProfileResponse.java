package com.aarovya.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.entities.DoctorProfile;

public class DoctorProfileResponse {

    private Long doctorProfileId;
    private Long userId;
    private String specialization;
    private String qualification;
    private String medicalRegistrationNumber;
    private Integer yearsOfExperience;
    private boolean verified;
    private BigDecimal consultationFee;
    private String verificationStatus;
    private OffsetDateTime createdAt;

    public DoctorProfileResponse(DoctorProfile profile) {
        this.doctorProfileId = profile.getDoctorProfileId();
        this.userId = profile.getUser().getUserId();
        this.specialization = profile.getSpecialization();
        this.qualification = profile.getQualification();
        this.medicalRegistrationNumber = profile.getMedicalRegistrationNumber();
        this.yearsOfExperience = profile.getYearsOfExperience();
        this.verified = profile.isVerified();
        this.consultationFee = profile.getConsultationFee();
        this.verificationStatus = profile.getVerificationStatus();
        this.createdAt = profile.getCreatedAt();
    }

    public Long getDoctorProfileId() {
        return doctorProfileId;
    }

    public Long getUserId() {
        return userId;
    }

    public String getSpecialization() {
        return specialization;
    }

    public String getQualification() {
        return qualification;
    }

    public String getMedicalRegistrationNumber() {
        return medicalRegistrationNumber;
    }

    public Integer getYearsOfExperience() {
        return yearsOfExperience;
    }

    public BigDecimal getConsultationFee() {
        return consultationFee;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public boolean isVerified() {
        return verified;
    }

}