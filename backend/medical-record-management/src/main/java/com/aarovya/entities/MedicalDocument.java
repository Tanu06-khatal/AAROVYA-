
package com.aarovya.entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "medical_documents")

public class MedicalDocument {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long medicalDocumentId;

	@NotBlank(message = "File name is required")
	@Size(max = 255)
	@Column(nullable = false, length = 255)
	private String fileName;

	@NotBlank(message = "Original file name is required")
	@Size(max = 255)
	@Column(nullable = false, length = 255)
	private String originalFileName;

	@NotBlank(message = "Content type is required")
	@Size(max = 100)
	@Column(nullable = false, length = 100)
	private String contentType;

	@NotNull(message = "File size is required")
	@Positive(message = "File size must be greater than zero")
	@Column(nullable = false)
	private Long fileSize;

	@NotBlank(message = "Storage path is required")
	@Size(max = 500)
	@Column(nullable = false, length = 500)
	private String storagePath;

	@Column(nullable = false, updatable = false)
	private LocalDateTime uploadedAt;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "medical_record_id", nullable = false)
	private MedicalRecord medicalRecord;

	public Long getMedicalDocumentId() {
		return medicalDocumentId;
	}

	public void setMedicalDocumentId(Long medicalDocumentId) {
		this.medicalDocumentId = medicalDocumentId;
	}

	public String getFileName() {
		return fileName;
	}

	public void setFileName(String fileName) {
		this.fileName = fileName;
	}

	public String getOriginalFileName() {
		return originalFileName;
	}

	public void setOriginalFileName(String originalFileName) {
		this.originalFileName = originalFileName;
	}

	public String getContentType() {
		return contentType;
	}

	public void setContentType(String contentType) {
		this.contentType = contentType;
	}

	public Long getFileSize() {
		return fileSize;
	}

	public void setFileSize(Long fileSize) {
		this.fileSize = fileSize;
	}

	public String getStoragePath() {
		return storagePath;
	}

	public void setStoragePath(String storagePath) {
		this.storagePath = storagePath;
	}

	public LocalDateTime getUploadedAt() {
		return uploadedAt;
	}

	public void setUploadedAt(LocalDateTime uploadedAt) {
		this.uploadedAt = uploadedAt;
	}

	public MedicalRecord getMedicalRecord() {
		return medicalRecord;
	}

	public void setMedicalRecord(MedicalRecord medicalRecord) {
		this.medicalRecord = medicalRecord;
	}

	@PrePersist
	protected void onCreate() {
		uploadedAt = LocalDateTime.now();
	}
}
