package com.aarovya.record.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.http.CacheControl;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

import com.aarovya.common.web.ApiResponses;
import com.aarovya.record.exception.RecordException;

import jakarta.servlet.http.HttpServletRequest;

/** Temporary error mapping for Member 3 APIs, to be replaced by Member 1's shared handler. */
@RestControllerAdvice(basePackages = {"com.aarovya.record", "com.aarovya.timeline", "com.aarovya.emergency", "com.aarovya.admin", "com.aarovya.ai"})
public class RecordExceptionHandler {

    @ExceptionHandler(RecordException.class)
    public ResponseEntity<Map<String, Object>> recordError(RecordException ex, HttpServletRequest request) {
        return error(ex.getStatus(), ex.getCode(), ex.getMessage(), Map.of(), request);
    }

    @ExceptionHandler(BindException.class)
    public ResponseEntity<Map<String, Object>> validationError(BindException ex, HttpServletRequest request) {
        Map<String, String> fields = new LinkedHashMap<>();
        for (FieldError field : ex.getBindingResult().getFieldErrors()) {
            fields.putIfAbsent(field.getField(), "Invalid or missing value.");
        }
        return error(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Invalid request fields.", fields, request);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class,
            MissingServletRequestParameterException.class, MissingServletRequestPartException.class})
    public ResponseEntity<Map<String, Object>> invalidRequest(HttpServletRequest request) {
        return error(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Invalid or missing request values.", Map.of(), request);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> oversized(HttpServletRequest request) {
        return error(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE", "Upload exceeds the size limit.", Map.of(), request);
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<Map<String, Object>> unsupportedMedia(HttpServletRequest request) {
        return error(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "INVALID_FILE_TYPE", "Unsupported request media type.", Map.of(), request);
    }

    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<Map<String, Object>> invalidMultipart(HttpServletRequest request) {
        return error(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Invalid multipart request.", Map.of(), request);
    }

    @ExceptionHandler({DataIntegrityViolationException.class, PessimisticLockingFailureException.class})
    public ResponseEntity<Map<String, Object>> conflict(HttpServletRequest request) {
        if (request.getRequestURI().contains("/emergency-")) {
            return error(HttpStatus.CONFLICT, "EMERGENCY_CONFLICT", "The emergency operation conflicts with current data.",
                    Map.of(), request);
        }
        if (request.getRequestURI().contains("/admin/") || request.getRequestURI().contains("/verifications")
                || request.getRequestURI().contains("/complaints")) {
            return error(HttpStatus.CONFLICT, "ADMIN_CONFLICT", "The administration operation conflicts with current data.",
                    Map.of(), request);
        }
        if (request.getRequestURI().contains("/ai-")) {
            return error(HttpStatus.CONFLICT, "AI_CONFLICT", "The AI operation conflicts with current data.", Map.of(), request);
        }
        return error(HttpStatus.CONFLICT, "RECORD_CONFLICT", "The record operation conflicts with current data.",
                Map.of(), request);
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<Map<String, Object>> optimisticConflict(HttpServletRequest request) {
        return error(HttpStatus.CONFLICT, "PROFILE_VERSION_CONFLICT", "The profile changed. Retrieve the current version before updating.",
                Map.of(), request);
    }

    private ResponseEntity<Map<String, Object>> error(HttpStatus status, String code, String message,
            Map<String, String> fields, HttpServletRequest request) {
        return ResponseEntity.status(status).cacheControl(CacheControl.noStore()).body(Map.of("code", code, "message", message,
                "requestId", ApiResponses.requestId(request), "fieldErrors", fields));
    }
}

