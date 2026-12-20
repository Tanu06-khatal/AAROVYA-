package com.aarovya.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class DependentRequest {

	@NotBlank(message = "Full name is required")
	@Size(max = 150, message = "Full name must not exceed 150 characters")
	@Pattern(regexp = "^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$", message = "Name can contain only alphabets and valid name separators")
	private String fullName;

	@NotNull(message = "Date of birth is required")
	@PastOrPresent(message = "Date of birth cannot be in the future")
	private LocalDate dateOfBirth;

	@NotBlank(message = "Relationship type is required")
	@Size(max = 30, message = "Relationship type must not exceed 30 characters")
	private String relationshipType;

	// Getters and Setters

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String fullName) {
		this.fullName = fullName;
	}

	public LocalDate getDateOfBirth() {
		return dateOfBirth;
	}

	public void setDateOfBirth(LocalDate dateOfBirth) {
		this.dateOfBirth = dateOfBirth;
	}

	public String getRelationshipType() {
		return relationshipType;
	}

	public void setRelationshipType(String relationshipType) {
		this.relationshipType = relationshipType;
	}
}