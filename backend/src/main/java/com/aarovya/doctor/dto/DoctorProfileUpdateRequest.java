
package com.aarovya.doctor.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class DoctorProfileUpdateRequest {


    @Size(max = 100,
          message = "Specialization cannot exceed 100 characters")
    @Pattern(regexp = "(?s).*\\S.*",
             message = "Specialization cannot be blank")
    private String specialization;


    @Size(max = 200,
          message = "Qualification cannot exceed 200 characters")
    @Pattern(regexp = "(?s).*\\S.*",
             message = "Qualification cannot be blank")
    private String qualification;


    @Min(value = 0,
         message = "Experience years cannot be negative")
    private Integer experienceYears;


    @DecimalMin(value = "0.00",
                message = "Consultation fee cannot be negative")
    @Digits(integer = 10, fraction = 2,
            message = "Invalid consultation fee format")
    private BigDecimal consultationFee;


    // Default constructor

    public DoctorProfileUpdateRequest() {

    }


    // Parameterized constructor

    public DoctorProfileUpdateRequest(
            String specialization,
            String qualification,
            Integer experienceYears,
            BigDecimal consultationFee) {

        this.specialization = specialization;
        this.qualification = qualification;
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
