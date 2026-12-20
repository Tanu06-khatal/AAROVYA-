package com.aarovya.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public class PatientProfileRequest {

	@NotNull(message = "Date of birth is required")
	@PastOrPresent(message = "Date of birth cannot be in the future")
	private LocalDate dateOfBirth;

	@Size(max = 30, message = "Gender must not exceed 30 characters")
	private String gender;

	@Pattern(regexp = "^(A|B|AB|O)[+-]$", message = "Enter a valid blood group such as A+, O- or AB+")
	private String bloodGroup;

	@Size(max = 500, message = "Address must not exceed 500 characters")
	private String address;

	@NotNull(message = "Preferred language is required")
	@Pattern(regexp = "^(en|hi|mr)$", message = "Preferred language must be en, hi or mr")
	private String preferredLanguage = "en";

	@PositiveOrZero(message = "Version cannot be negative")
	private Integer version;

	public LocalDate getDateOfBirth() {
		return dateOfBirth;
	}

	public void setDateOfBirth(LocalDate dateOfBirth) {
		this.dateOfBirth = dateOfBirth;
	}

	public String getGender() {
		return gender;
	}

	public void setGender(String gender) {
		this.gender = gender;
	}

	public String getBloodGroup() {
		return bloodGroup;
	}

	public void setBloodGroup(String bloodGroup) {
		this.bloodGroup = bloodGroup;
	}

	public String getAddress() {
		return address;
	}

	public void setAddress(String address) {
		this.address = address;
	}

	public String getPreferredLanguage() {
		return preferredLanguage;
	}

	public void setPreferredLanguage(String preferredLanguage) {
		this.preferredLanguage = preferredLanguage;
	}

	public Integer getVersion() {
		return version;
	}

	public void setVersion(Integer version) {
		this.version = version;
	}
}