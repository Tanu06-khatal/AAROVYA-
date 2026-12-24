package com.aarovya.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import jakarta.persistence.OptimisticLockException;
import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice(basePackages = "com.aarovya.controller")
public class GlobalExceptionHandler {

	private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	private ResponseEntity<ErrorResponse> buildResponse(HttpStatus status, String code, String message,
			HttpServletRequest request) {

		ErrorResponse errorResponse = new ErrorResponse(status.value(), status.getReasonPhrase(), message,
				request.getRequestURI());

		errorResponse.setCode(code);

		errorResponse.setRequestId((String) request.getAttribute("requestId"));

		return ResponseEntity.status(status).body(errorResponse);
	}

    @ExceptionHandler(com.aarovya.record.exception.RecordException.class)
    public ResponseEntity<ErrorResponse> handleRecordError(com.aarovya.record.exception.RecordException exception,
            HttpServletRequest request) {
        return buildResponse(exception.getStatus(), exception.getCode(), exception.getMessage(), request);
    }

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ErrorResponse> handleResourceNotFound(ResourceNotFoundException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.NOT_FOUND, "RESOURCE_NOT_FOUND", exception.getMessage(), request);
	}

	@ExceptionHandler(DuplicateResourceException.class)
	public ResponseEntity<ErrorResponse> handleDuplicateResource(DuplicateResourceException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.CONFLICT, "DUPLICATE_RESOURCE", exception.getMessage(), request);
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ErrorResponse> handleIllegalArgument(IllegalArgumentException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", exception.getMessage(), request);
	}

	@ExceptionHandler(BadCredentialsException.class)
	public ResponseEntity<ErrorResponse> handleBadCredentials(BadCredentialsException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
				"Invalid or expired authentication credentials", request);
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.FORBIDDEN, "FORBIDDEN", "You are not authorized to perform this operation",
				request);
	}

	@ExceptionHandler(ProfileVersionConflictException.class)
	public ResponseEntity<ErrorResponse> handleVersionConflict(ProfileVersionConflictException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.CONFLICT, "VERSION_CONFLICT", exception.getMessage(), request);
	}

	@ExceptionHandler({ OptimisticLockException.class, ObjectOptimisticLockingFailureException.class })
	public ResponseEntity<ErrorResponse> handleOptimisticLock(Exception exception, HttpServletRequest request) {

		return buildResponse(HttpStatus.CONFLICT, "VERSION_CONFLICT",
				"Resource has been modified. Fetch the latest data", request);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException exception,
			HttpServletRequest request) {

		Map<String, String> fieldErrors = new LinkedHashMap<>();

		for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {

			fieldErrors.put(fieldError.getField(), fieldError.getDefaultMessage());
		}

		ErrorResponse errorResponse = new ErrorResponse(HttpStatus.BAD_REQUEST.value(),
				HttpStatus.BAD_REQUEST.getReasonPhrase(), "Validation failed", request.getRequestURI(), fieldErrors);

		errorResponse.setCode("VALIDATION_FAILED");

		errorResponse.setRequestId((String) request.getAttribute("requestId"));

		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<ErrorResponse> handleDataIntegrity(DataIntegrityViolationException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.CONFLICT, "DATABASE_CONSTRAINT_VIOLATION",
				"Operation violates a database constraint", request);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ErrorResponse> handleInvalidRequestBody(HttpMessageNotReadableException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.BAD_REQUEST, "INVALID_REQUEST_BODY", "Request body is missing or invalid",
				request);
	}

	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<ErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.BAD_REQUEST, "INVALID_PARAMETER",
				"Invalid request parameter: " + exception.getName(), request);
	}

	@ExceptionHandler(MissingServletRequestParameterException.class)
	public ResponseEntity<ErrorResponse> handleMissingParameter(MissingServletRequestParameterException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.BAD_REQUEST, "MISSING_PARAMETER",
				"Required parameter is missing: " + exception.getParameterName(), request);
	}

	@ExceptionHandler(NoResourceFoundException.class)
	public ResponseEntity<ErrorResponse> handleEndpointNotFound(NoResourceFoundException exception,
			HttpServletRequest request) {

		return buildResponse(HttpStatus.NOT_FOUND, "ENDPOINT_NOT_FOUND", "Requested endpoint was not found", request);
	}

	@ExceptionHandler(HttpRequestMethodNotSupportedException.class)
	public ResponseEntity<ErrorResponse> handleMethodNotSupported(HttpRequestMethodNotSupportedException exception,
			HttpServletRequest request) {

		ErrorResponse errorResponse = new ErrorResponse(HttpStatus.METHOD_NOT_ALLOWED.value(),
				HttpStatus.METHOD_NOT_ALLOWED.getReasonPhrase(), "HTTP method is not supported for this endpoint",
				request.getRequestURI());

		errorResponse.setCode("METHOD_NOT_ALLOWED");

		errorResponse.setRequestId((String) request.getAttribute("requestId"));

		return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).headers(exception.getHeaders()).body(errorResponse);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ErrorResponse> handleGenericException(Exception exception, HttpServletRequest request) {

		logger.error("Unexpected error. Request ID: {}, Exception: {}", request.getAttribute("requestId"),
				exception.getClass().getSimpleName());

		return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_SERVER_ERROR", "An unexpected error occurred",
				request);
	}
}