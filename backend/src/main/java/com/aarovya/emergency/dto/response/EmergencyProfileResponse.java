package com.aarovya.emergency.dto.response;

import java.time.OffsetDateTime;

import com.fasterxml.jackson.annotation.JsonInclude;

public class EmergencyProfileResponse {

    private Long emergencyProfileId;

    private Long patientId;

    private String bloodGroup;

    private String allergies;

    private String medicalConditions;

    private String essentialMedications;

    private String emergencyNotes;

    private Integer version;

    private OffsetDateTime updatedAt;

    public EmergencyProfileResponse() {
    }

    public EmergencyProfileResponse(Long emergencyProfileId, Long patientId, String bloodGroup,
            String allergies, String medicalConditions, String essentialMedications, String emergencyNotes,
            Integer version, OffsetDateTime updatedAt) {
        this.emergencyProfileId = emergencyProfileId;
        this.patientId = patientId;
        this.bloodGroup = bloodGroup;
        this.allergies = allergies;
        this.medicalConditions = medicalConditions;
        this.essentialMedications = essentialMedications;
        this.emergencyNotes = emergencyNotes;
        this.version = version;
        this.updatedAt = updatedAt;
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public Long getEmergencyProfileId() {
        return emergencyProfileId;
    }

    public void setEmergencyProfileId(Long emergencyProfileId) {
        this.emergencyProfileId = emergencyProfileId;
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public String getAllergies() {
        return allergies;
    }

    public void setAllergies(String allergies) {
        this.allergies = allergies;
    }

    public String getMedicalConditions() {
        return medicalConditions;
    }

    public void setMedicalConditions(String medicalConditions) {
        this.medicalConditions = medicalConditions;
    }

    public String getEssentialMedications() {
        return essentialMedications;
    }

    public void setEssentialMedications(String essentialMedications) {
        this.essentialMedications = essentialMedications;
    }

    public String getEmergencyNotes() {
        return emergencyNotes;
    }

    public void setEmergencyNotes(String emergencyNotes) {
        this.emergencyNotes = emergencyNotes;
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public Integer getVersion() {
        return version;
    }

    public void setVersion(Integer version) {
        this.version = version;
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

}
