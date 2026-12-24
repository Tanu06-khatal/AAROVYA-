
package com.aarovya.doctor.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.doctor.enums.VerificationStatus;

public class DoctorProfileResponse {


    private Long doctorId;
    private String fullName;

    private String specialization;

    private String qualification;

    private String registrationNumber;

    private Integer experienceYears;

    private BigDecimal consultationFee;

    private VerificationStatus verificationStatus;

    private OffsetDateTime createdAt;


    // Default constructor

    public DoctorProfileResponse() {

    }


    // Parameterized constructor

    public DoctorProfileResponse(
            Long doctorId,
            String specialization,
            String qualification,
            String registrationNumber,
            Integer experienceYears,
            BigDecimal consultationFee,
            VerificationStatus verificationStatus,
            OffsetDateTime createdAt) {

        this.doctorId = doctorId;
        this.specialization = specialization;
        this.qualification = qualification;
        this.registrationNumber = registrationNumber;
        this.experienceYears = experienceYears;
        this.consultationFee = consultationFee;
        this.verificationStatus = verificationStatus;
        this.createdAt = createdAt;
    }


    // Getters and setters

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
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


    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }


    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
        this.experienceYears = experienceYears;
    }


    public BigDecimal getConsultationFee() {
        return consultationFee;
    }

    public void setConsultationFee(BigDecimal consultationFee) {
        this.consultationFee = consultationFee;
    }


    public VerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(
            VerificationStatus verificationStatus) {

        this.verificationStatus = verificationStatus;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
