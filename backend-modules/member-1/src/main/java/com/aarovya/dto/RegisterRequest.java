package com.aarovya.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

	@NotBlank(message = "Full name is required")
	@Size(min = 2, max = 150, message = "Full name must contain 2 to 150 characters")
	@Pattern(regexp = "^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$", message = "Name can contain only alphabets and valid name separators")
	private String fullName;

	@NotBlank(message = "Email is required")
	@Email(message = "Invalid email address")
	@Size(max = 255, message = "Email must not exceed 255 characters")
	@Pattern(regexp = "^[A-Za-z0-9._%+-]+@gmail\\.com$", message = "Only Gmail addresses are allowed")
	private String email;

	@Pattern(regexp = "^\\+?[0-9]{10,19}$", message = "Invalid mobile number")
	private String mobileNumber;

	@NotBlank(message = "Password is required")
	@Size(min = 12, max = 72, message = "Password must contain 12 to 72 characters")
	private String password;

	@NotBlank(message = "Role name is required")
	@Size(max = 30, message = "Role name must not exceed 30 characters")
	private String roleName;

	@NotNull(message = "Date of birth is required")
	@PastOrPresent(message = "Date of birth cannot be in the future")
	private LocalDate dateOfBirth;

	public RegisterRequest() {
	}

	// Getters and Setters

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String fullName) {
		this.fullName = fullName;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getMobileNumber() {
		return mobileNumber;
	}

	public void setMobileNumber(String mobileNumber) {
		this.mobileNumber = mobileNumber;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}

	public String getRoleName() {
		return roleName;
	}

	public void setRoleName(String roleName) {
		this.roleName = roleName;
	}

	public LocalDate getDateOfBirth() {
		return dateOfBirth;
	}

	public void setDateOfBirth(LocalDate dateOfBirth) {
		this.dateOfBirth = dateOfBirth;
	}
}