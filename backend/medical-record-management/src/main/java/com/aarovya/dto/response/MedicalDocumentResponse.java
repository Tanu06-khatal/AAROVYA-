
package com.aarovya.dto.response;

import java.time.LocalDateTime;




public class MedicalDocumentResponse {

    private Long medicalDocumentId;

    private String fileName;

    private String originalFileName;

    private String contentType;

    private Long fileSize;

    private Long medicalRecordId;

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

	public Long getMedicalRecordId() {
		return medicalRecordId;
	}

	public void setMedicalRecordId(Long medicalRecordId) {
		this.medicalRecordId = medicalRecordId;
	}

	public LocalDateTime getUploadedAt() {
		return uploadedAt;
	}

	public void setUploadedAt(LocalDateTime uploadedAt) {
		this.uploadedAt = uploadedAt;
	}

	private LocalDateTime uploadedAt;
}
