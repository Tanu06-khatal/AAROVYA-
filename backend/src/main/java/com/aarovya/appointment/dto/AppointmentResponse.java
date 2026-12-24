
package com.aarovya.appointment.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.doctor.enums.ConsultationMode;


public class AppointmentResponse {


    // Variable declarations

    private Long appointmentId;

    private Long patientId;

    private Long doctorId;

    private Long availabilityId;

    private String specialization;

    private OffsetDateTime startTime;

    private OffsetDateTime endTime;

    private ConsultationMode consultationMode;

    private String reason;

    private BigDecimal priceAtBooking;

    private AppointmentStatus status;

    private Integer version;

    private OffsetDateTime createdAt;

    private OffsetDateTime updatedAt;


    // Default constructor

    public AppointmentResponse() {

    }


    // Parameterized constructor

    public AppointmentResponse(
            Long appointmentId,
            Long patientId,
            Long doctorId,
            Long availabilityId,
            String specialization,
            OffsetDateTime startTime,
            OffsetDateTime endTime,
            ConsultationMode consultationMode,
            String reason,
            BigDecimal priceAtBooking,
            AppointmentStatus status,
            Integer version,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt) {

        this.appointmentId = appointmentId;

        this.patientId = patientId;

        this.doctorId = doctorId;

        this.availabilityId = availabilityId;

        this.specialization = specialization;

        this.startTime = startTime;

        this.endTime = endTime;

        this.consultationMode = consultationMode;

        this.reason = reason;

        this.priceAtBooking = priceAtBooking;

        this.status = status;

        this.version = version;

        this.createdAt = createdAt;

        this.updatedAt = updatedAt;
    }


    // Getters and setters

    public Long getAppointmentId() {

        return appointmentId;
    }


    public void setAppointmentId(
            Long appointmentId) {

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


    public Long getAvailabilityId() {

        return availabilityId;
    }


    public void setAvailabilityId(
            Long availabilityId) {

        this.availabilityId = availabilityId;
    }


    public String getSpecialization() {

        return specialization;
    }


    public void setSpecialization(
            String specialization) {

        this.specialization = specialization;
    }


    public OffsetDateTime getStartTime() {

        return startTime;
    }


    public void setStartTime(
            OffsetDateTime startTime) {

        this.startTime = startTime;
    }


    public OffsetDateTime getEndTime() {

        return endTime;
    }


    public void setEndTime(
            OffsetDateTime endTime) {

        this.endTime = endTime;
    }


    public ConsultationMode getConsultationMode() {

        return consultationMode;
    }


    public void setConsultationMode(
            ConsultationMode consultationMode) {

        this.consultationMode = consultationMode;
    }


    public String getReason() {

        return reason;
    }


    public void setReason(String reason) {

        this.reason = reason;
    }


    public BigDecimal getPriceAtBooking() {

        return priceAtBooking;
    }


    public void setPriceAtBooking(
            BigDecimal priceAtBooking) {

        this.priceAtBooking = priceAtBooking;
    }


    public AppointmentStatus getStatus() {

        return status;
    }


    public void setStatus(
            AppointmentStatus status) {

        this.status = status;
    }


    public Integer getVersion() {

        return version;
    }


    public void setVersion(Integer version) {

        this.version = version;
    }


    public OffsetDateTime getCreatedAt() {

        return createdAt;
    }


    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }


    public OffsetDateTime getUpdatedAt() {

        return updatedAt;
    }


    public void setUpdatedAt(
            OffsetDateTime updatedAt) {

        this.updatedAt = updatedAt;
    }

}
