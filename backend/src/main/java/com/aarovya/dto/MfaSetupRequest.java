package com.aarovya.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class MfaSetupRequest {

	@NotBlank(message = "Factor type is required")
	@Pattern(regexp = "^EMAIL_OTP$", message = "Only EMAIL_OTP is currently supported")
	private String factorType;

	public String getFactorType() {
		return factorType;
	}

	public void setFactorType(String factorType) {
		this.factorType = factorType;
	}
}