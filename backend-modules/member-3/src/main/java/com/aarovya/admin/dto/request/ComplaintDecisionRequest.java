package com.aarovya.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import com.aarovya.admin.enums.ComplaintStatus;

public class ComplaintDecisionRequest {

    @NotNull
    private ComplaintStatus status;

    @NotBlank
    private String resolution;

    public ComplaintDecisionRequest() {
    }

    public ComplaintDecisionRequest(ComplaintStatus status, String resolution) {
        this.status = status;
        this.resolution = resolution;
    }

    public ComplaintStatus getStatus() {
        return status;
    }

    public void setStatus(ComplaintStatus status) {
        this.status = status;
    }

    public String getResolution() {
        return resolution;
    }

    public void setResolution(String resolution) {
        this.resolution = resolution;
    }

}
