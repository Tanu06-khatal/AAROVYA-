
package com.aarovya.doctor.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class DoctorProfileRequest {


    @NotBlank(message = "Specialization is required")
    @Size(max = 100,
          message = "Specialization cannot exceed 100 characters")
    private String specialization;


    @NotBlank(message = "Qualification is required")
    @Size(max = 200,
          message = "Qualification cannot exceed 200 characters")
    private String qualification;


    @NotBlank(message = "Registration number is required")
    @Size(max = 100,
          message = "Registration number cannot exceed 100 characters")
    private String registrationNumber;


    @NotNull(message = "Experience years are required")
    @Min(value = 0,
         message = "Experience years cannot be negative")
    private Integer experienceYears;


    @NotNull(message = "Consultation fee is required")
    @DecimalMin(value = "0.00",
                message = "Consultation fee cannot be negative")
    @Digits(integer = 10, fraction = 2,
            message = "Invalid consultation fee format")
    private BigDecimal consultationFee;


    // Default constructor

    public DoctorProfileRequest() {

    }


    // Parameterized constructor

    public DoctorProfileRequest(
            String specialization,
            String qualification,
            String registrationNumber,
            Integer experienceYears,
            BigDecimal consultationFee) {

        this.specialization = specialization;
        this.qualification = qualification;
        this.registrationNumber = registrationNumber;
        this.experienceYears = experienceYears;
        this.consultationFee = consultationFee;
    }


    // Getters and setters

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

}
