package com.aarovya.emergency.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class EmergencyAccessRequestDto {

    @NotBlank
    @Size(max = 43)
    private String token;

    @NotBlank
    @Size(min = 10)
    private String justification;

    public EmergencyAccessRequestDto() {
    }

    public EmergencyAccessRequestDto(String token, String justification) {
        this.token = token;
        this.justification = justification;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getJustification() {
        return justification;
    }

    public void setJustification(String justification) {
        this.justification = justification;
    }

}
