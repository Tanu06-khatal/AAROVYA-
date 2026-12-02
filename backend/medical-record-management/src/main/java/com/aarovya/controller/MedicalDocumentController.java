
package com.aarovya.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.aarovya.dto.response.DocumentDownloadResponse;
import com.aarovya.dto.response.MedicalDocumentResponse;
import com.aarovya.service.MedicalDocumentService;

@RestController
@RequestMapping("/api/medical-documents")

public class MedicalDocumentController {

	public MedicalDocumentController(MedicalDocumentService documentService) {
		super();
		this.documentService = documentService;
	}

	private final MedicalDocumentService documentService;

	@PostMapping(value = "/upload/{recordId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<MedicalDocumentResponse> uploadDocument(@PathVariable Long recordId,
			@RequestParam("file") MultipartFile file) {

		return ResponseEntity.status(HttpStatus.CREATED).body(documentService.uploadDocument(recordId, file));
	}

	@GetMapping("/record/{recordId}")
	public ResponseEntity<List<MedicalDocumentResponse>> getDocuments(@PathVariable Long recordId) {

		return ResponseEntity.ok(documentService.getDocumentsByRecordId(recordId));
	}

	@GetMapping("/{documentId}/download")
	public ResponseEntity<ByteArrayResource> downloadDocument(@PathVariable Long documentId) {

		DocumentDownloadResponse response = documentService.downloadDocument(documentId);

		ByteArrayResource resource = new ByteArrayResource(response.getData());

		String fileName = response.getFileName().replace("/", "_").replace("\\", "_").replace("\r", "_").replace("\n",
				"_");

		ContentDisposition disposition = ContentDisposition.attachment().filename(fileName, StandardCharsets.UTF_8)
				.build();

		return ResponseEntity.ok().contentType(MediaType.parseMediaType(response.getContentType()))
				.header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString()).cacheControl(CacheControl.noStore())
				.contentLength(response.getData().length).body(resource);
	}
}
