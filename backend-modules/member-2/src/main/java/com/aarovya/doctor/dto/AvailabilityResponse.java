
package com.aarovya.doctor.dto;

import java.time.OffsetDateTime;

import com.aarovya.doctor.enums.AvailabilityStatus;
import com.aarovya.doctor.enums.ConsultationMode;

public class AvailabilityResponse {


    private Long availabilityId;

    private Long doctorId;

    private OffsetDateTime startTime;

    private OffsetDateTime endTime;

    private ConsultationMode consultationMode;

    private AvailabilityStatus status;


    // Default constructor

    public AvailabilityResponse() {

    }


    // Parameterized constructor

    public AvailabilityResponse(
            Long availabilityId,
            Long doctorId,
            OffsetDateTime startTime,
            OffsetDateTime endTime,
            ConsultationMode consultationMode,
            AvailabilityStatus status) {

        this.availabilityId = availabilityId;
        this.doctorId = doctorId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.consultationMode = consultationMode;
        this.status = status;
    }


    // Getters and setters

    public Long getAvailabilityId() {
        return availabilityId;
    }

    public void setAvailabilityId(Long availabilityId) {
        this.availabilityId = availabilityId;
    }


    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }


    public OffsetDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(OffsetDateTime startTime) {
        this.startTime = startTime;
    }


    public OffsetDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(OffsetDateTime endTime) {
        this.endTime = endTime;
    }


    public ConsultationMode getConsultationMode() {
        return consultationMode;
    }

    public void setConsultationMode(
            ConsultationMode consultationMode) {

        this.consultationMode = consultationMode;
    }


    public AvailabilityStatus getStatus() {
        return status;
    }

    public void setStatus(AvailabilityStatus status) {
        this.status = status;
    }

}
