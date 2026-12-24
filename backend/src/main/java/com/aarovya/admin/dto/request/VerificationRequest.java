package com.aarovya.admin.dto.request;

import jakarta.validation.constraints.Positive;

public class VerificationRequest {

    @Positive
    private Long doctorId;

    @Positive
    private Long labId;

    public VerificationRequest() {
    }

    public VerificationRequest(Long doctorId, Long labId) {
        this.doctorId = doctorId;
        this.labId = labId;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public Long getLabId() {
        return labId;
    }

    public void setLabId(Long labId) {
        this.labId = labId;
    }

}
