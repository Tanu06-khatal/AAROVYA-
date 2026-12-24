package com.aarovya.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class UpdateUserRequest {

	@NotBlank(message = "Full name is required")
	@Size(min = 2, max = 150, message = "Full name must contain 2 to 150 characters")
	@Pattern(regexp = "^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$", message = "Name can contain only alphabets and valid name separators")
	private String fullName;

	@Pattern(regexp = "^\\+?[0-9]{10,19}$", message = "Invalid mobile number")
	private String mobileNumber;

	// Getters and Setters

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String fullName) {
		this.fullName = fullName;
	}

	public String getMobileNumber() {
		return mobileNumber;
	}

	public void setMobileNumber(String mobileNumber) {
		this.mobileNumber = mobileNumber;
	}
}