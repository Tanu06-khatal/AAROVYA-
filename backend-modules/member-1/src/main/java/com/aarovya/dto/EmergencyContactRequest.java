package com.aarovya.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class EmergencyContactRequest {

	@NotBlank(message = "Contact name is required")
	@Size(max = 150, message = "Contact name must not exceed 150 characters")
	@Pattern(regexp = "^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$", message = "Name can contain only alphabets and valid name separators")
	private String contactName;

	@NotBlank(message = "Relationship is required")
	@Size(max = 50, message = "Relationship must not exceed 50 characters")
	private String relationship;

	@NotBlank(message = "Phone number is required")
	@Pattern(regexp = "^\\+?[0-9]{10,19}$", message = "Enter a valid phone number")
	private String phoneNumber;

	@NotNull(message = "Priority is required")
	@Positive(message = "Priority must be greater than zero")
	private Integer priority;

	// Getters and Setters

	public String getContactName() {
		return contactName;
	}

	public void setContactName(String contactName) {
		this.contactName = contactName;
	}

	public String getRelationship() {
		return relationship;
	}

	public void setRelationship(String relationship) {
		this.relationship = relationship;
	}

	public String getPhoneNumber() {
		return phoneNumber;
	}

	public void setPhoneNumber(String phoneNumber) {
		this.phoneNumber = phoneNumber;
	}

	public Integer getPriority() {
		return priority;
	}

	public void setPriority(Integer priority) {
		this.priority = priority;
	}
}