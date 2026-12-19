
package com.aarovya.lab.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class LaboratoryRequest {


    @NotBlank(message = "Laboratory name is required")
    @Size(max = 200,
          message = "Laboratory name cannot exceed 200 characters")
    private String labName;


    @NotBlank(message = "Registration number is required")
    @Size(max = 100,
          message = "Registration number cannot exceed 100 characters")
    private String registrationNumber;


    @NotBlank(message = "Laboratory address is required")
    @Size(max = 2000,
          message = "Address cannot exceed 2000 characters")
    private String address;


    @NotBlank(message = "Contact number is required")
    @Size(max = 20,
          message = "Contact number cannot exceed 20 characters")
    @Pattern(regexp = "^\\+?[0-9]{7,15}$",
             message = "Invalid contact number format")
    private String contactNumber;


    // Default constructor

    public LaboratoryRequest() {

    }


    // Parameterized constructor

    public LaboratoryRequest(
            String labName,
            String registrationNumber,
            String address,
            String contactNumber) {

        this.labName = labName;
        this.registrationNumber = registrationNumber;
        this.address = address;
        this.contactNumber = contactNumber;
    }


    // Getters and setters

    public String getLabName() {
        return labName;
    }

    public void setLabName(String labName) {
        this.labName = labName;
    }


    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(
            String registrationNumber) {

        this.registrationNumber = registrationNumber;
    }


    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }


    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

}
