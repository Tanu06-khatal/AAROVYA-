
package com.aarovya.consultation.dto;

import java.time.OffsetDateTime;

import com.aarovya.consultation.enums.ConsultationStatus;
import com.aarovya.doctor.enums.ConsultationMode;

public class ConsultationResponse {

    private Long consultationId;

    private Long appointmentId;

    private Long patientId;

    private Long doctorId;

    private ConsultationMode consultationMode;

    private ConsultationStatus status;

    private OffsetDateTime startedAt;

    private OffsetDateTime completedAt;

    private OffsetDateTime createdAt;


    // Default constructor

    public ConsultationResponse() {

    }


    // Parameterized constructor

    public ConsultationResponse(
            Long consultationId,
            Long appointmentId,
            Long patientId,
            Long doctorId,
            ConsultationMode consultationMode,
            ConsultationStatus status,
            OffsetDateTime startedAt,
            OffsetDateTime completedAt,
            OffsetDateTime createdAt) {

        this.consultationId = consultationId;
        this.appointmentId = appointmentId;
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.consultationMode = consultationMode;
        this.status = status;
        this.startedAt = startedAt;
        this.completedAt = completedAt;
        this.createdAt = createdAt;
    }


    // Getters and setters

    public Long getConsultationId() {
        return consultationId;
    }

    public void setConsultationId(Long consultationId) {
        this.consultationId = consultationId;
    }


    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }


    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }


    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }


    public ConsultationMode getConsultationMode() {
        return consultationMode;
    }

    public void setConsultationMode(
            ConsultationMode consultationMode) {

        this.consultationMode = consultationMode;
    }


    public ConsultationStatus getStatus() {
        return status;
    }

    public void setStatus(ConsultationStatus status) {
        this.status = status;
    }


    public OffsetDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(OffsetDateTime startedAt) {
        this.startedAt = startedAt;
    }


    public OffsetDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(OffsetDateTime completedAt) {
        this.completedAt = completedAt;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
