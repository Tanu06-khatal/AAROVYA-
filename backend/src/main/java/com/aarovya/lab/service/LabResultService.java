
package com.aarovya.lab.service;

import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.lab.dto.LabResultRequest;
import com.aarovya.lab.dto.LabResultResponse;
import com.aarovya.lab.dto.PublishResultRequest;

import com.aarovya.lab.entity.Laboratory;
import com.aarovya.lab.entity.LabBooking;
import com.aarovya.lab.entity.LabResult;
import com.aarovya.lab.entity.LabStaff;
import com.aarovya.lab.entity.Specimen;

import com.aarovya.lab.enums.LabBookingStatus;
import com.aarovya.lab.enums.LabResultStatus;
import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;
import com.aarovya.lab.enums.SpecimenStatus;
import com.aarovya.lab.enums.VerificationStatus;

import com.aarovya.lab.repository.LabBookingRepository;
import com.aarovya.lab.repository.LabResultRepository;
import com.aarovya.lab.repository.LabStaffRepository;
import com.aarovya.lab.repository.SpecimenRepository;

import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;
import com.aarovya.clinical.exception.ServiceUnavailableException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;
import com.aarovya.integration.MedicalRecordGateway;
import com.aarovya.integration.AuditGateway;
import com.aarovya.notification.service.LabNotificationService;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.security.UserRole;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
@Transactional(readOnly = true)
public class LabResultService {


    // ==========================================
    // DEPENDENCIES
    // ==========================================

    private final LabResultRepository
            labResultRepository;

    private final LabBookingRepository
            labBookingRepository;

    private final LabStaffRepository
            labStaffRepository;

    private final SpecimenRepository
            specimenRepository;

    private final CurrentUserService
            currentUserService;

    private final AuthorizationService
            authorizationService;

    private final IdentityGateway
            identityGateway;

    private final VerificationGateway
            verificationGateway;

    private final MedicalRecordGateway
            medicalRecordGateway;

    private final AuditGateway
            auditGateway;

    private final LabNotificationService labNotifications;
    private final EntityManager
            entityManager;


    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public LabResultService(
            LabResultRepository labResultRepository,
            LabBookingRepository labBookingRepository,
            LabStaffRepository labStaffRepository,
            SpecimenRepository specimenRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            MedicalRecordGateway medicalRecordGateway,
            AuditGateway auditGateway,
            EntityManager entityManager,
            LabNotificationService labNotifications) {

        this.labResultRepository = labResultRepository;
        this.labBookingRepository = labBookingRepository;
        this.labStaffRepository = labStaffRepository;
        this.specimenRepository = specimenRepository;
        this.currentUserService = currentUserService;
        this.authorizationService = authorizationService;
        this.identityGateway = identityGateway;
        this.verificationGateway = verificationGateway;
        this.medicalRecordGateway = medicalRecordGateway;
        this.auditGateway = auditGateway;
        this.labNotifications = labNotifications;
        this.entityManager = entityManager;
    }


    // ==========================================
    // 1. CREATE LABORATORY RESULT
    // ==========================================

    @Transactional
    public LabResultResponse createLabResult(
            Long bookingId,
            LabResultRequest request) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                bookingId,
                "Laboratory booking ID");

        ValidationUtils.requireNonNull(
                request,
                "Laboratory result request");


        // Validate structured result data

        validateResultData(
                request.getResultData());


        // Lock booking

        LabBooking booking =
                lockBooking(bookingId);


        // Validate authorized laboratory staff

        requireLabStaff(
                booking,
                true,
                LabStaffRole.TECHNICIAN,
                LabStaffRole.MANAGER);


        // Validate previous result

        LabResult previousResult = null;

        if (request.getPreviousResultId() != null) {

            previousResult =
                    validatePreviousResult(
                            booking,
                            request.getPreviousResultId());

            if (booking.getStatus()
                    != LabBookingStatus.COMPLETED) {

                throw new ConflictException(
                        "Only completed bookings support result amendments");
            }

        } else {

            if (booking.getStatus()
                    != LabBookingStatus.COLLECTED) {

                throw new ConflictException(
                        "Specimen must be collected before creating result");
            }


            // Prevent duplicate original result

            Long existingResults =
                    entityManager.createQuery(
                        """
                        SELECT COUNT(r)
                        FROM LabResult r
                        WHERE r.booking.bookingId = :bookingId
                        """,
                        Long.class)

                        .setParameter(
                                "bookingId",
                                bookingId)

                        .getSingleResult();

            if (existingResults > 0) {

                throw new ConflictException(
                        "Result already exists for this booking");
            }
        }


        // Retrieve and validate specimen

        Specimen specimen =
                lockSpecimen(bookingId);

        if (previousResult == null) {

            if (specimen.getStatus()
                    != SpecimenStatus.COLLECTED) {

                throw new ConflictException(
                        "Specimen is not eligible for processing");
            }

        } else {

            if (specimen.getStatus()
                    != SpecimenStatus.PROCESSED) {

                throw new ConflictException(
                        "Processed specimen is required for amendment");
            }
        }


        // Create result entity

        LabResult result =
                new LabResult();

        result.setBooking(booking);

        result.setPreviousResult(
                previousResult);

        result.setResultData(
                new java.util.LinkedHashMap<>(
                        request.getResultData()));

        result.setStatus(
                LabResultStatus.DRAFT);

        result.setCreatedBy(
                currentUserService.getCurrentUserId());

        result.setCreatedAt(
                DateTimeUtils.nowUtc());


        // Save draft result

        LabResult savedResult =
                labResultRepository.saveAndFlush(
                        result);


        // Update original booking workflow

        if (previousResult == null) {

            specimen.setStatus(
                    SpecimenStatus.PROCESSING);

            specimenRepository.saveAndFlush(
                    specimen);

            booking.setStatus(
                    LabBookingStatus.PROCESSING);

            labBookingRepository.saveAndFlush(
                    booking);
        }


        // Record audit

        recordAudit(
                savedResult,
                previousResult == null
                    ? "LAB_RESULT_CREATED"
                    : "LAB_RESULT_AMENDMENT_CREATED");

        return toResponse(
                savedResult);
    }


    // ==========================================
    // 2. VALIDATE LABORATORY RESULT
    // ==========================================

    @Transactional
    public LabResultResponse validateLabResult(
            Long resultId) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                resultId,
                "Laboratory result ID");


        // Lock booking and result

        LabResult result =
                lockResult(resultId);

        LabBooking booking =
                result.getBooking();


        // Only authorized validator

        requireLabStaff(
                booking,
                true,
                LabStaffRole.VALIDATOR);


        Long validatorId =
                currentUserService.getCurrentUserId();


        // Prevent self-validation

        if (Objects.equals(
                result.getCreatedBy(),
                validatorId)) {

            throw new ForbiddenException(
                    "Result creator cannot validate the same result");
        }


        // Idempotent validation

        if (result.getStatus()
                == LabResultStatus.VALIDATED) {

            if (!Objects.equals(
                    result.getValidatedBy(),
                    validatorId)) {

                throw new ConflictException(
                        "Result was validated by another validator");
            }

            return toResponse(result);
        }


        // Validate current status

        if (result.getStatus()
                != LabResultStatus.DRAFT) {

            throw new ConflictException(
                    "Only draft results can be validated");
        }


        // Validate booking workflow

        requireValidResultWorkflow(
                result);


        // Validate result data

        validateResultData(
                result.getResultData());


        // Update validation fields

        result.setValidatedBy(
                validatorId);

        result.setValidatedAt(
                DateTimeUtils.nowUtc());

        result.setStatus(
                LabResultStatus.VALIDATED);


        // Save validated result

        LabResult savedResult =
                labResultRepository.saveAndFlush(
                        result);


        // Record audit

        recordAudit(
                savedResult,
                "LAB_RESULT_VALIDATED");

        return toResponse(
                savedResult);
    }


    // ==========================================
    // 3. PUBLISH LABORATORY RESULT
    // ==========================================

    @Transactional
    public LabResultResponse publishLabResult(
            Long resultId,
            PublishResultRequest request) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                resultId,
                "Laboratory result ID");

        ValidationUtils.requireNonNull(
                request,
                "Publish result request");

        ValidationUtils.normalizeRequiredText(
                request.getIdempotencyKey(),
                200,
                "Idempotency key");


        // Lock booking and result

        LabResult result =
                lockResult(resultId);

        LabBooking booking =
                result.getBooking();


        // Validate publishing permission

        requireLabStaff(
                booking,
                true,
                LabStaffRole.VALIDATOR,
                LabStaffRole.MANAGER);


        // Return previously published result

        if (result.getStatus()
                == LabResultStatus.PUBLISHED) {

            return toResponse(result);
        }


        // Only validated results can be published

        if (result.getStatus()
                != LabResultStatus.VALIDATED) {

            throw new ConflictException(
                    "Only validated results can be published");
        }

        if (result.getValidatedBy() == null
                || result.getValidatedAt() == null

                || Objects.equals(
                    result.getCreatedBy(),
                    result.getValidatedBy())) {

            throw new ConflictException(
                    "Result validation details are invalid");
        }


        // Validate workflow

        requireValidResultWorkflow(
                result);


        // Validate specimen before publication

        Specimen specimen =
                lockSpecimen(
                        booking.getBookingId());

        boolean amendment =
                result.getPreviousResult() != null;

        if (!amendment
                && specimen.getStatus()
                    != SpecimenStatus.PROCESSING) {

            throw new ConflictException(
                    "Specimen must be processing");
        }

        if (amendment
                && specimen.getStatus()
                    != SpecimenStatus.PROCESSED) {

            throw new ConflictException(
                    "Amendment requires processed specimen");
        }


        // Validate previous published version

        LabResult previousResult = null;

        Long previousRecordVersionId = null;

        if (amendment) {

            previousResult =
                    entityManager.find(
                            LabResult.class,
                            result.getPreviousResult()
                                .getResultId(),
                            LockModeType.PESSIMISTIC_WRITE);

            if (previousResult == null
                    || previousResult.getStatus()
                        != LabResultStatus.PUBLISHED

                    || !Objects.equals(
                        previousResult.getBooking()
                            .getBookingId(),
                        booking.getBookingId())

                    || previousResult
                        .getRecordVersionId() == null) {

                throw new ConflictException(
                        "Previous published result is invalid");
            }

            previousRecordVersionId =
                    previousResult.getRecordVersionId();
        }


        // Stable publication key for retry protection

        String publicationKey =
                "aarovya-lab-result-" + resultId;


        // Publish through Member 3 integration

        Long recordVersionId =
                medicalRecordGateway.publishLabResult(

                    booking.getPatientId(),

                    booking.getLabTest()
                        .getLaboratory()
                        .getLabId(),

                    booking.getBookingId(),

                    result.getResultId(),

                    result.getValidatedBy(),

                    result.getValidatedAt(),

                    result.getResultData(),

                    previousRecordVersionId,

                    publicationKey);


        // Validate authoritative record ID

        if (recordVersionId == null
                || recordVersionId <= 0) {

            throw new ServiceUnavailableException(
                    "Medical record publication could not be confirmed");
        }

        if (Objects.equals(
                recordVersionId,
                previousRecordVersionId)) {

            throw new ServiceUnavailableException(
                    "Medical record version is invalid");
        }


        // Update result publication fields

        result.setRecordVersionId(
                recordVersionId);

        result.setPublishedAt(
                DateTimeUtils.nowUtc());

        result.setStatus(
                LabResultStatus.PUBLISHED);

        LabResult savedResult =
                labResultRepository.saveAndFlush(
                        result);


        // Mark previous result as amended

        if (previousResult != null) {

            previousResult.setStatus(
                    LabResultStatus.AMENDED);

            labResultRepository.saveAndFlush(
                    previousResult);

            recordAudit(
                    previousResult,
                    "LAB_RESULT_AMENDED");
        }


        // Complete original specimen and booking

        if (!amendment) {

            specimen.setStatus(
                    SpecimenStatus.PROCESSED);

            specimenRepository.saveAndFlush(
                    specimen);

            booking.setStatus(
                    LabBookingStatus.COMPLETED);

            labBookingRepository.saveAndFlush(
                    booking);
        }


        // Record publication audit

        recordAudit(
                savedResult,
                "LAB_RESULT_PUBLISHED");

        labNotifications.labResultPublished(booking.getPatientId());
        return toResponse(
                savedResult);
    }


    // ==========================================
    // 4. GET LABORATORY RESULT
    // ==========================================

    public com.aarovya.dto.PageResponse<LabResultResponse> listBookingResults(Long bookingId, int page, int size) {
        requireActiveAccount();
        ValidationUtils.requirePositiveId(bookingId, "Laboratory booking ID");
        LabBooking booking = labBookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Laboratory booking not found"));
        requireLabStaff(booking, false, LabStaffRole.MANAGER, LabStaffRole.TECHNICIAN, LabStaffRole.VALIDATOR);
        var pageable = com.aarovya.common.util.PaginationUtils.create(page, size);
        var results = labResultRepository.findByBooking_BookingIdOrderByCreatedAtDesc(bookingId, pageable)
                .map(this::toResponse);
        return new com.aarovya.dto.PageResponse<>(results);
    }

    public LabResultResponse getLabResultById(
            Long resultId) {

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                resultId,
                "Laboratory result ID");

        LabResult result =
                labResultRepository
                    .findById(resultId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Laboratory result not found"));


        // Authorized laboratory staff

        if (currentUserService.hasRole(
                UserRole.LABORATORY)) {

            requireLabStaff(
                    result.getBooking(),
                    false,
                    LabStaffRole.MANAGER,
                    LabStaffRole.TECHNICIAN,
                    LabStaffRole.VALIDATOR);

            return toResponse(result);
        }


        // Patient or authorized guardian

        authorizationService
            .requirePatientOrGuardianAccess(

                result.getBooking()
                    .getPatientId(),

                PatientAccessPermission
                    .LAB_RESULT_READ);


        // Hide unpublished results

        if (result.getStatus()
                != LabResultStatus.PUBLISHED

                && result.getStatus()
                    != LabResultStatus.AMENDED) {

            throw new ResourceNotFoundException(
                    "Published laboratory result not found");
        }

        return toResponse(result);
    }


    // ==========================================
    // 5. VALIDATE RESULT DATA
    // ==========================================

    private void validateResultData(
            Map<String, Object> resultData) {

        if (resultData == null
                || resultData.isEmpty()) {

            throw new BadRequestException(
                    "Laboratory result data is required");
        }

        if (resultData.size() > 100) {

            throw new BadRequestException(
                    "Maximum 100 result fields are allowed");
        }

        for (String key : resultData.keySet()) {

            ValidationUtils.normalizeRequiredText(
                    key,
                    200,
                    "Result field name");
        }
    }


    // ==========================================
    // 6. VALIDATE PREVIOUS RESULT
    // ==========================================

    private LabResult validatePreviousResult(
            LabBooking booking,
            Long previousResultId) {

        ValidationUtils.requirePositiveId(
                previousResultId,
                "Previous result ID");

        LabResult previousResult =
                entityManager.find(
                        LabResult.class,
                        previousResultId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (previousResult == null

                || !Objects.equals(
                    previousResult.getBooking()
                        .getBookingId(),
                    booking.getBookingId())) {

            throw new ResourceNotFoundException(
                    "Previous result not found");
        }

        if (previousResult.getStatus()
                != LabResultStatus.PUBLISHED

                || previousResult.getRecordVersionId()
                    == null) {

            throw new ConflictException(
                    "Only published results can be amended");
        }


        // Prevent conflicting amendment branches

        Long amendmentCount =
                entityManager.createQuery(
                    """
                    SELECT COUNT(r)
                    FROM LabResult r
                    WHERE r.previousResult.resultId = :resultId
                    """,
                    Long.class)

                    .setParameter(
                            "resultId",
                            previousResultId)

                    .getSingleResult();

        if (amendmentCount > 0) {

            throw new ConflictException(
                    "Result already has an amendment");
        }

        return previousResult;
    }


    // ==========================================
    // 7. VALIDATE RESULT WORKFLOW
    // ==========================================

    private void requireValidResultWorkflow(
            LabResult result) {

        LabBooking booking =
                result.getBooking();

        if (result.getPreviousResult() == null) {

            if (booking.getStatus()
                    != LabBookingStatus.PROCESSING) {

                throw new ConflictException(
                        "Booking must be processing");
            }

        } else {

            if (booking.getStatus()
                    != LabBookingStatus.COMPLETED) {

                throw new ConflictException(
                        "Amendment requires completed booking");
            }
        }
    }


    // ==========================================
    // 8. LOCK BOOKING
    // ==========================================

    private LabBooking lockBooking(
            Long bookingId) {

        LabBooking booking =
                entityManager.find(
                        LabBooking.class,
                        bookingId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (booking == null) {

            throw new ResourceNotFoundException(
                    "Laboratory booking not found");
        }

        return booking;
    }


    // ==========================================
    // 9. LOCK RESULT
    // ==========================================

    private LabResult lockResult(
            Long resultId) {


        // Retrieve booking ID without loading result

        Long bookingId =
                entityManager.createQuery(
                    """
                    SELECT r.booking.bookingId
                    FROM LabResult r
                    WHERE r.resultId = :resultId
                    """,
                    Long.class)

                    .setParameter(
                            "resultId",
                            resultId)

                    .getResultList()
                    .stream()
                    .findFirst()
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Laboratory result not found"));


        // Lock booking first

        lockBooking(bookingId);


        // Lock result second

        LabResult result =
                entityManager.find(
                        LabResult.class,
                        resultId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (result == null) {

            throw new ResourceNotFoundException(
                    "Laboratory result not found");
        }

        if (!Objects.equals(
                result.getBooking().getBookingId(),
                bookingId)) {

            throw new ConflictException(
                    "Result booking association changed");
        }

        return result;
    }


    // ==========================================
    // 10. LOCK SPECIMEN
    // ==========================================

    private Specimen lockSpecimen(
            Long bookingId) {

        List<Specimen> specimens =
                entityManager.createQuery(
                    """
                    SELECT s
                    FROM Specimen s
                    WHERE s.booking.bookingId = :bookingId
                    ORDER BY s.specimenId
                    """,
                    Specimen.class)

                    .setParameter(
                            "bookingId",
                            bookingId)

                    .setLockMode(
                            LockModeType.PESSIMISTIC_WRITE)

                    .getResultList();

        if (specimens.size() != 1) {

            throw new ConflictException(
                    "Exactly one specimen is required");
        }

        return specimens.getFirst();
    }


    // ==========================================
    // 11. VALIDATE LABORATORY STAFF
    // ==========================================

    private void requireLabStaff(
            LabBooking booking,
            boolean lockMembership,
            LabStaffRole... allowedRoles) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

        Laboratory laboratory =
                booking.getLabTest()
                    .getLaboratory();

        Long userId =
                currentUserService.getCurrentUserId();

        LabStaff staff =
                labStaffRepository
                    .findByLaboratory_LabIdAndUserIdAndStatus(

                        laboratory.getLabId(),

                        userId,

                        LabStaffStatus.ACTIVE)

                    .orElseThrow(() ->
                        new ForbiddenException(
                                "Active laboratory membership is required"));

        if (lockMembership) {

            entityManager.refresh(
                    staff,
                    LockModeType.PESSIMISTIC_WRITE);
        }

        authorizationService.requireApprovedLabStaff(

                staff,

                laboratory.getLabId(),

                allowedRoles);

        if (laboratory.getVerificationStatus()
                != VerificationStatus.APPROVED

                || !verificationGateway
                    .isLaboratoryApproved(
                        laboratory.getLabId())) {

            throw new ForbiddenException(
                    "Approved laboratory is required");
        }
    }


    // ==========================================
    // 12. VALIDATE ACTIVE ACCOUNT
    // ==========================================

    private void requireActiveAccount() {

        Long userId =
                currentUserService.getCurrentUserId();

        if (!identityGateway.isUserActive(
                userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }
    }


    // ==========================================
    // 13. RECORD AUDIT
    // ==========================================

    private void recordAudit(
            LabResult result,
            String action) {

        auditGateway.record(

                currentUserService.getCurrentUserId(),

                result.getBooking().getPatientId(),

                "LAB_RESULT",

                result.getResultId(),

                action,

                AuditGateway.Outcome.SUCCESS,

                null);
    }


    // ==========================================
    // 14. ENTITY TO RESPONSE DTO
    // ==========================================

    private LabResultResponse toResponse(
            LabResult result) {

        LabBooking booking =
                result.getBooking();

        Long previousResultId =
                result.getPreviousResult() == null
                    ? null
                    : result.getPreviousResult()
                        .getResultId();

        return new LabResultResponse(

                result.getResultId(),

                booking.getBookingId(),

                booking.getPatientId(),

                booking.getLabTest()
                    .getLaboratory()
                    .getLabId(),

                booking.getLabTest()
                    .getTestId(),

                booking.getLabTest()
                    .getTestName(),

                result.getRecordVersionId(),

                previousResultId,

                result.getResultData(),

                result.getStatus(),

                result.getCreatedBy(),

                result.getValidatedBy(),

                result.getValidatedAt(),

                result.getPublishedAt(),

                result.getCreatedAt());
    }

}
