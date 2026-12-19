package com.aarovya.emergency.dto.request;

import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.PositiveOrZero;

public class EmergencyProfileRequest {

    @Size(max = 10)
    private String bloodGroup;

    private String allergies;

    private String medicalConditions;

    private String essentialMedications;

    private String emergencyNotes;

    @PositiveOrZero
    private Integer version;

    public EmergencyProfileRequest() {
    }

    public EmergencyProfileRequest(String bloodGroup, String allergies, String medicalConditions,
            String essentialMedications, String emergencyNotes, Integer version) {
        this.bloodGroup = bloodGroup;
        this.allergies = allergies;
        this.medicalConditions = medicalConditions;
        this.essentialMedications = essentialMedications;
        this.emergencyNotes = emergencyNotes;
        this.version = version;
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

    public Integer getVersion() {
        return version;
    }

    public void setVersion(Integer version) {
        this.version = version;
    }

}
