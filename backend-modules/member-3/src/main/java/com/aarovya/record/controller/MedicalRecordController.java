package com.aarovya.record.controller;

import static com.aarovya.common.web.ApiResponses.pageResponse;
import static com.aarovya.common.web.ApiResponses.requestId;
import static com.aarovya.common.web.ApiResponses.response;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.aarovya.record.dto.request.AuthenticityReviewRequest;
import com.aarovya.record.dto.request.RecordShareRequest;
import com.aarovya.record.dto.request.RecordUploadRequest;
import com.aarovya.record.dto.response.RecordDownload;
import com.aarovya.record.dto.response.RecordVersionResponse;
import com.aarovya.record.service.MedicalRecordService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class MedicalRecordController {

    private final MedicalRecordService service;

    public MedicalRecordController(MedicalRecordService service) {
        this.service = service;
    }

    @PostMapping(value = "/patients/{id}/records", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadRecord(@PathVariable Long id,
            @Valid @ModelAttribute RecordUploadRequest input, @RequestPart("file") MultipartFile file,
            HttpServletRequest request) {
        String requestId = requestId(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response(service.uploadRecord(id, input, file, requestId), requestId));
    }

    @GetMapping("/patients/{id}/records")
    public Map<String, Object> listRecords(@PathVariable Long id, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, @RequestParam(required = false) String recordType,
            HttpServletRequest request) {
        String requestId = requestId(request);
        return pageResponse(service.listRecords(id, recordType, page, size, requestId), requestId);
    }

    @GetMapping("/records/{id}")
    public Map<String, Object> getRecord(@PathVariable Long id, HttpServletRequest request) {
        String requestId = requestId(request);
        return response(service.getRecord(id, requestId), requestId);
    }

    @GetMapping("/records/{id}/versions")
    public Map<String, Object> listVersions(@PathVariable Long id, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size, HttpServletRequest request) {
        String requestId = requestId(request);
        return pageResponse(service.listVersions(id, page, size, requestId), requestId);
    }

    @PostMapping(value = "/records/{id}/versions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadVersion(@PathVariable Long id,
            @RequestPart("file") MultipartFile file, HttpServletRequest request) {
        String requestId = requestId(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response(service.uploadVersion(id, file, requestId), requestId));
    }

    @GetMapping("/record-versions/{id}/download")
    public ResponseEntity<Resource> downloadVersion(@PathVariable Long id, HttpServletRequest request) {
        RecordDownload download = service.downloadVersion(id, requestId(request));
        RecordVersionResponse metadata = download.getMetadata();
        String disposition = ContentDisposition.attachment().filename(metadata.getFileName(), StandardCharsets.UTF_8)
                .build().toString();
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(metadata.getFileType()))
                .contentLength(metadata.getFileSize())
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition)
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .header("X-Content-Type-Options", "nosniff")
                .body(download.getResource());
    }

    @PostMapping("/records/{id}/share")
    public ResponseEntity<Map<String, Object>> shareRecord(@PathVariable Long id,
            @Valid @RequestBody RecordShareRequest input, HttpServletRequest request) {
        String requestId = requestId(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response(service.shareRecord(id, input, requestId), requestId));
    }

    @PostMapping("/records/{id}/authenticity-reviews")
    public Map<String, Object> reviewAuthenticity(@PathVariable Long id,
            @Valid @RequestBody AuthenticityReviewRequest input, HttpServletRequest request) {
        String requestId = requestId(request);
        return response(service.reviewAuthenticity(id, input, requestId), requestId);
    }

}
