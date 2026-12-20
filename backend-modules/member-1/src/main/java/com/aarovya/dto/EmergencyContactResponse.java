package com.aarovya.dto;

import java.time.OffsetDateTime;

import com.aarovya.entities.EmergencyContact;

public class EmergencyContactResponse {

    private Long contactId;
    private Long patientProfileId;
    private String contactName;
    private String relationship;
    private String phoneNumber;
    private Integer priority;
    private OffsetDateTime createdAt;

    public EmergencyContactResponse(EmergencyContact contact) {

        this.contactId = contact.getContactId();

        this.patientProfileId = contact.getPatientProfile()
                .getPatientProfileId();

        this.contactName = contact.getContactName();
        this.relationship = contact.getRelationship();
        this.phoneNumber = contact.getPhoneNumber();
        this.priority = contact.getPriority();
        this.createdAt = contact.getCreatedAt();
    }

    public Long getContactId() {
        return contactId;
    }

    public Long getPatientProfileId() {
        return patientProfileId;
    }

    public String getContactName() {
        return contactName;
    }

    public String getRelationship() {
        return relationship;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public Integer getPriority() {
        return priority;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }
}