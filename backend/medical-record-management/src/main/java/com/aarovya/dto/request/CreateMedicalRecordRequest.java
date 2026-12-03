
package com.aarovya.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class CreateMedicalRecordRequest {

	@NotBlank(message = "Record title is required")
	@Size(max = 150)
	private String recordTitle;

	@Size(max = 1000)
	private String description;

	@NotNull(message = "Record date is required")
	@PastOrPresent(message = "Record date cannot be in the future")
	private LocalDate recordDate;

	@Size(max = 100)
	private String doctorName;

	@Size(max = 150)
	private String hospitalName;

	@NotNull(message = "Patient ID is required")
	@Positive(message = "Patient ID must be positive")
	private Long patientProfileId;

	@Positive(message = "Category ID must be positive")
	private Long categoryId;

	public String getRecordTitle() {
		return recordTitle;
	}

	public void setRecordTitle(String recordTitle) {
		this.recordTitle = recordTitle;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public LocalDate getRecordDate() {
		return recordDate;
	}

	public void setRecordDate(LocalDate recordDate) {
		this.recordDate = recordDate;
	}

	public String getDoctorName() {
		return doctorName;
	}

	public void setDoctorName(String doctorName) {
		this.doctorName = doctorName;
	}

	public String getHospitalName() {
		return hospitalName;
	}

	public void setHospitalName(String hospitalName) {
		this.hospitalName = hospitalName;
	}

	public Long getPatientProfileId() {
		return patientProfileId;
	}

	public void setPatientProfileId(Long patientProfileId) {
		this.patientProfileId = patientProfileId;
	}

	public Long getCategoryId() {
		return categoryId;
	}

	public void setCategoryId(Long categoryId) {
		this.categoryId = categoryId;
	}
}
