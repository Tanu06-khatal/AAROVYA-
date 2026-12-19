
package com.aarovya.lab.entity;

import java.time.OffsetDateTime;

import com.aarovya.lab.enums.VerificationStatus;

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
@Table(name = "laboratories")
public class Laboratory {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "lab_id")
    private Long labId;

    @Column(name = "owner_id", nullable = false)
    private Long ownerId;

    @Column(name = "lab_name", nullable = false, length = 200)
    private String labName;

    @Column(name = "registration_number", nullable = false,
            unique = true, length = 100)
    private String registrationNumber;

    @Column(name = "address", nullable = false,
            columnDefinition = "TEXT")
    private String address;

    @Column(name = "contact_number", nullable = false,
            length = 20)
    private String contactNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false,
            length = 20)
    private VerificationStatus verificationStatus =
            VerificationStatus.PENDING;

    @Column(name = "created_at", nullable = false,
            updatable = false)
    private OffsetDateTime createdAt;


    // Default constructor

    public Laboratory() {

    }


    // Parameterized constructor

    public Laboratory(Long ownerId,
                      String labName,
                      String registrationNumber,
                      String address,
                      String contactNumber) {

        this.ownerId = ownerId;
        this.labName = labName;
        this.registrationNumber = registrationNumber;
        this.address = address;
        this.contactNumber = contactNumber;
        this.verificationStatus = VerificationStatus.PENDING;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }

        if (verificationStatus == null) {
            verificationStatus = VerificationStatus.PENDING;
        }

    }


    // Getters and setters

    public Long getLabId() {
        return labId;
    }

    public void setLabId(Long labId) {
        this.labId = labId;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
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

    public void setRegistrationNumber(String registrationNumber) {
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
