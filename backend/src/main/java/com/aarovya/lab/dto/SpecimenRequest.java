
package com.aarovya.lab.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class SpecimenRequest {


    @NotBlank(message = "Specimen code is required")
    @Size(max = 100,
          message = "Specimen code cannot exceed 100 characters")
    @Pattern(regexp = "^[A-Za-z0-9_-]+$",
             message = "Invalid specimen code format")
    private String specimenCode;


    @NotBlank(message = "Specimen type is required")
    @Size(max = 50,
          message = "Specimen type cannot exceed 50 characters")
    private String specimenType;


    // Default constructor

    public SpecimenRequest() {

    }


    // Parameterized constructor

    public SpecimenRequest(
            String specimenCode,
            String specimenType) {

        this.specimenCode = specimenCode;
        this.specimenType = specimenType;
    }


    // Getters and setters

    public String getSpecimenCode() {
        return specimenCode;
    }

    public void setSpecimenCode(
            String specimenCode) {

        this.specimenCode = specimenCode;
    }


    public String getSpecimenType() {
        return specimenType;
    }

    public void setSpecimenType(
            String specimenType) {

        this.specimenType = specimenType;
    }

}
