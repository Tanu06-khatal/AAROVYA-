
package com.aarovya.exception;

import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.dao.OptimisticLockingFailureException;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.http.converter.HttpMessageNotReadableException;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;

import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.HttpMediaTypeNotSupportedException;

import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.MissingServletRequestParameterException;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.method.annotation.HandlerMethodValidationException;

import org.springframework.web.servlet.resource.NoResourceFoundException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private final Environment environment;

    public GlobalExceptionHandler(Environment environment) {
        this.environment = environment;
    }

    // ==========================================
    // 1. Resource not found - 404
    // ==========================================

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(
            ResourceNotFoundException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.NOT_FOUND,
                ex.getMessage(),
                request);
    }

    // ==========================================
    // 2. Bad request - 400
    // ==========================================

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ErrorResponse> handleBadRequest(
            BadRequestException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                ex.getMessage(),
                request);
    }

    // ==========================================
    // 3. Unauthorized - 401
    // ==========================================

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleUnauthorized(
            UnauthorizedException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.UNAUTHORIZED,
                "Authentication is required",
                request);
    }

    // ==========================================
    // 4. Forbidden - 403
    // ==========================================

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ErrorResponse> handleForbidden(
            ForbiddenException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.FORBIDDEN,
                "Access denied",
                request);
    }

    // ==========================================
    // 5. Business conflict - 409
    // ==========================================

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ErrorResponse> handleConflict(
            ConflictException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.CONFLICT,
                ex.getMessage(),
                request);
    }

    // ==========================================
    // 6. Service unavailable - 503
    // UPDATED: Development diagnostic logging
    // ==========================================

    @ExceptionHandler(ServiceUnavailableException.class)
    public ResponseEntity<ErrorResponse> handleUnavailable(
            ServiceUnavailableException ex,
            HttpServletRequest request) {

        logger.error(
                "SERVICE UNAVAILABLE | Method: {} | Path: {}",
                request.getMethod(),
                request.getRequestURI());

        if (isDevelopmentProfile()) {

            logger.error(
                    "DEV 503 ROOT CAUSE: {}",
                    ex.getMessage(),
                    ex);
        }

        return buildResponse(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Required service is temporarily unavailable",
                request);
    }

    // ==========================================
    // 7. DTO validation errors - 400
    // ==========================================

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        Map<String, String> fieldErrors =
                new LinkedHashMap<>();

        ex.getBindingResult()
                .getFieldErrors()
                .forEach(fieldError ->
                        fieldErrors.putIfAbsent(
                                fieldError.getField(),
                                fieldError.getDefaultMessage()
                        )
                );

        ex.getBindingResult()
                .getGlobalErrors()
                .forEach(objectError ->
                        fieldErrors.putIfAbsent(
                                "_global",
                                objectError.getDefaultMessage()
                        )
                );

        ErrorResponse response = new ErrorResponse(
                OffsetDateTime.now(ZoneOffset.UTC),
                HttpStatus.BAD_REQUEST.value(),
                HttpStatus.BAD_REQUEST.getReasonPhrase(),
                "Request validation failed",
                request.getRequestURI(),
                fieldErrors);

        return ResponseEntity
                .badRequest()
                .body(response);
    }

    // ==========================================
    // 8. Constraint validation errors - 400
    // ==========================================

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(
            ConstraintViolationException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Validation constraint failed",
                request);
    }

    // ==========================================
    // 9. Controller method validation
    // ==========================================

    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ErrorResponse> handleMethodValidation(
            HandlerMethodValidationException ex,
            HttpServletRequest request) {

        if (ex.isForReturnValue()) {

            logger.error(
                    "Controller return value validation failed");

            return buildResponse(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "An unexpected server error occurred",
                    request);
        }

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Request parameter validation failed",
                request);
    }

    // ==========================================
    // 10. Invalid JSON or enum value - 400
    // ==========================================

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleInvalidJson(
            HttpMessageNotReadableException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Malformed JSON or invalid request field value",
                request);
    }

    // ==========================================
    // 11. Invalid parameter type - 400
    // ==========================================

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Invalid value for parameter: " + ex.getName(),
                request);
    }

    // ==========================================
    // 12. Missing query parameter - 400
    // ==========================================

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> handleMissingParameter(
            MissingServletRequestParameterException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Required parameter is missing: "
                        + ex.getParameterName(),
                request);
    }

    // ==========================================
    // 13. Missing request header - 400
    // ==========================================

    @ExceptionHandler(MissingRequestHeaderException.class)
    public ResponseEntity<ErrorResponse> handleMissingHeader(
            MissingRequestHeaderException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Required header is missing: "
                        + ex.getHeaderName(),
                request);
    }

    // ==========================================
    // 14. PostgreSQL integrity violations
    // ==========================================

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrity(
            DataIntegrityViolationException ex,
            HttpServletRequest request) {

        String sqlState = findSqlState(ex);

        if ("23505".equals(sqlState)
                || "23503".equals(sqlState)
                || "23P01".equals(sqlState)) {

            return buildResponse(
                    HttpStatus.CONFLICT,
                    "Operation conflicts with existing data",
                    request);
        }

        logger.error(
                "Database integrity failure. SQL state: {}",
                sqlState);

        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Unable to complete the requested operation",
                request);
    }

    // ==========================================
    // 15. Optimistic locking conflict - 409
    // ==========================================

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ErrorResponse> handleOptimisticLock(
            OptimisticLockingFailureException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.CONFLICT,
                "Resource was modified by another request. "
                        + "Refresh and try again",
                request);
    }

    // ==========================================
    // 16. Pessimistic locking conflict - 409
    // ==========================================

    @ExceptionHandler(PessimisticLockingFailureException.class)
    public ResponseEntity<ErrorResponse> handlePessimisticLock(
            PessimisticLockingFailureException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.CONFLICT,
                "Resource is currently being updated. "
                        + "Please try again",
                request);
    }

    // ==========================================
    // 17. Spring Security authentication - 401
    // ==========================================

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponse> handleAuthenticationException(
            AuthenticationException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.UNAUTHORIZED,
                "Authentication is required",
                request);
    }

    // ==========================================
    // 18. Spring Security access denied - 403
    // ==========================================

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(
            AccessDeniedException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.FORBIDDEN,
                "Access denied",
                request);
    }

    // ==========================================
    // 19. API endpoint not found - 404
    // ==========================================

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponse> handleNoResource(
            NoResourceFoundException ex,
            HttpServletRequest request) {

        return buildResponse(
                HttpStatus.NOT_FOUND,
                "Requested endpoint or resource not found",
                request);
    }

    // ==========================================
    // 20. Unsupported HTTP method - 405
    // ==========================================

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorResponse> handleInvalidMethod(
            HttpRequestMethodNotSupportedException ex,
            HttpServletRequest request) {

        HttpHeaders headers = new HttpHeaders();
        headers.putAll(ex.getHeaders());

        ErrorResponse response = new ErrorResponse(
                OffsetDateTime.now(ZoneOffset.UTC),
                HttpStatus.METHOD_NOT_ALLOWED.value(),
                HttpStatus.METHOD_NOT_ALLOWED.getReasonPhrase(),
                "HTTP method is not supported for this endpoint",
                request.getRequestURI());

        return new ResponseEntity<>(
                response,
                headers,
                HttpStatus.METHOD_NOT_ALLOWED);
    }

    // ==========================================
    // 21. Unsupported content type - 415
    // ==========================================

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ErrorResponse> handleMediaType(
            HttpMediaTypeNotSupportedException ex,
            HttpServletRequest request) {

        HttpHeaders headers = new HttpHeaders();
        headers.putAll(ex.getHeaders());

        ErrorResponse response = new ErrorResponse(
                OffsetDateTime.now(ZoneOffset.UTC),
                HttpStatus.UNSUPPORTED_MEDIA_TYPE.value(),
                HttpStatus.UNSUPPORTED_MEDIA_TYPE.getReasonPhrase(),
                "Unsupported request content type",
                request.getRequestURI());

        return new ResponseEntity<>(
                response,
                headers,
                HttpStatus.UNSUPPORTED_MEDIA_TYPE);
    }

    // ==========================================
    // 22. Unexpected exceptions - 500
    // ==========================================

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpected(
            Exception ex,
            HttpServletRequest request) {

        logger.error(
                "Unexpected application failure. Type: {}",
                ex.getClass().getSimpleName());

        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "An unexpected server error occurred",
                request);
    }

    // ==========================================
    // 23. Development profile check
    // ==========================================

    private boolean isDevelopmentProfile() {

        return environment.acceptsProfiles(
                Profiles.of(
                        "(dev | test) & !prod & !production"));
    }

    // ==========================================
    // 24. Common error response builder
    // ==========================================

    private ResponseEntity<ErrorResponse> buildResponse(
            HttpStatus status,
            String message,
            HttpServletRequest request) {

        ErrorResponse response = new ErrorResponse(
                OffsetDateTime.now(ZoneOffset.UTC),
                status.value(),
                status.getReasonPhrase(),
                message,
                request.getRequestURI());

        return ResponseEntity
                .status(status)
                .body(response);
    }

    // ==========================================
    // 25. Extract PostgreSQL SQL state
    // ==========================================

    private String findSqlState(Throwable throwable) {

        Throwable current = throwable;

        while (current != null) {

            if (current instanceof SQLException sqlException) {
                return sqlException.getSQLState();
            }

            if (current.getCause() == current) {
                break;
            }

            current = current.getCause();
        }

        return null;
    }
}
