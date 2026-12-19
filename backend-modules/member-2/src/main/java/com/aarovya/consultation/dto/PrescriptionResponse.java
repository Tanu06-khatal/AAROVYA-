
package com.aarovya.consultation.dto;

import java.time.OffsetDateTime;
import java.util.List;

import com.aarovya.consultation.enums.PrescriptionStatus;

public class PrescriptionResponse {


    private Long prescriptionId;

    private Long consultationId;

    private Long doctorId;

    private Long patientId;

    private Long previousPrescriptionId;

    private String instructions;

    private PrescriptionStatus status;

    private OffsetDateTime issuedAt;

    private List<PrescriptionItemResponse> items;


    // Default constructor

    public PrescriptionResponse() {

    }


    // Parameterized constructor

    public PrescriptionResponse(
            Long prescriptionId,
            Long consultationId,
            Long doctorId,
            Long patientId,
            Long previousPrescriptionId,
            String instructions,
            PrescriptionStatus status,
            OffsetDateTime issuedAt,
            List<PrescriptionItemResponse> items) {

        this.prescriptionId = prescriptionId;
        this.consultationId = consultationId;
        this.doctorId = doctorId;
        this.patientId = patientId;
        this.previousPrescriptionId = previousPrescriptionId;
        this.instructions = instructions;
        this.status = status;
        this.issuedAt = issuedAt;
        this.items = items;
    }


    // Getters and setters

    public Long getPrescriptionId() {
        return prescriptionId;
    }

    public void setPrescriptionId(Long prescriptionId) {
        this.prescriptionId = prescriptionId;
    }


    public Long getConsultationId() {
        return consultationId;
    }

    public void setConsultationId(Long consultationId) {
        this.consultationId = consultationId;
    }


    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }


    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }


    public Long getPreviousPrescriptionId() {
        return previousPrescriptionId;
    }

    public void setPreviousPrescriptionId(
            Long previousPrescriptionId) {

        this.previousPrescriptionId = previousPrescriptionId;
    }


    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }


    public PrescriptionStatus getStatus() {
        return status;
    }

    public void setStatus(PrescriptionStatus status) {
        this.status = status;
    }


    public OffsetDateTime getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(OffsetDateTime issuedAt) {
        this.issuedAt = issuedAt;
    }


    public List<PrescriptionItemResponse> getItems() {
        return items;
    }

    public void setItems(
            List<PrescriptionItemResponse> items) {

        this.items = items;
    }

}
