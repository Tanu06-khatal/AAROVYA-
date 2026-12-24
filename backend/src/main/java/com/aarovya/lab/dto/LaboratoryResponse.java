
package com.aarovya.lab.dto;

import java.time.OffsetDateTime;

import com.aarovya.lab.enums.VerificationStatus;

public class LaboratoryResponse {


    private Long labId;

    private String labName;

    private String registrationNumber;

    private String address;

    private String contactNumber;

    private VerificationStatus verificationStatus;

    private OffsetDateTime createdAt;


    // Default constructor

    public LaboratoryResponse() {

    }


    // Parameterized constructor

    public LaboratoryResponse(
            Long labId,
            String labName,
            String registrationNumber,
            String address,
            String contactNumber,
            VerificationStatus verificationStatus,
            OffsetDateTime createdAt) {

        this.labId = labId;
        this.labName = labName;
        this.registrationNumber = registrationNumber;
        this.address = address;
        this.contactNumber = contactNumber;
        this.verificationStatus = verificationStatus;
        this.createdAt = createdAt;
    }


    // Getters and setters

    public Long getLabId() {
        return labId;
    }

    public void setLabId(Long labId) {
        this.labId = labId;
    }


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
