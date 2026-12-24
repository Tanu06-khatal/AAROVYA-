
package com.aarovya.doctor.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.doctor.enums.VerificationStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "\"doctorProfiles\"")
public class DoctorProfile {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "doctor_id")
    private Long doctorId;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "specialization", nullable = false, length = 100)
    private String specialization;

    @Column(name = "qualification", nullable = false, length = 200)
    private String qualification;

    @Column(name = "registration_number", nullable = false,
            unique = true, length = 100)
    private String registrationNumber;

    @Column(name = "experience_years", nullable = false)
    private Integer experienceYears = 0;

    @Column(name = "consultation_fee", nullable = false,
            precision = 12, scale = 2)
    private BigDecimal consultationFee = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false, length = 20)
    private VerificationStatus verificationStatus =
            VerificationStatus.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;


    // Default constructor

    public DoctorProfile() {

    }


    // Parameterized constructor

    public DoctorProfile(Long userId,
                         String specialization,
                         String qualification,
                         String registrationNumber,
                         Integer experienceYears,
                         BigDecimal consultationFee) {

        this.userId = userId;
        this.specialization = specialization;
        this.qualification = qualification;
        this.registrationNumber = registrationNumber;
        this.experienceYears = experienceYears;
        this.consultationFee = consultationFee;
        this.verificationStatus = VerificationStatus.PENDING;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }

        if (experienceYears == null) {
            experienceYears = 0;
        }

        if (consultationFee == null) {
            consultationFee = BigDecimal.ZERO;
        }

        if (verificationStatus == null) {
            verificationStatus = VerificationStatus.PENDING;
        }

    }


    // Getters and setters

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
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
