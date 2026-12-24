
package com.aarovya.lab.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Objects;

import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.lab.dto.LabBookingRequest;
import com.aarovya.lab.dto.LabBookingResponse;
import com.aarovya.lab.dto.SpecimenRequest;
import com.aarovya.lab.dto.SpecimenResponse;

import com.aarovya.lab.entity.Laboratory;
import com.aarovya.lab.entity.LabTest;
import com.aarovya.lab.entity.LabBooking;
import com.aarovya.lab.entity.LabStaff;
import com.aarovya.lab.entity.Specimen;

import com.aarovya.lab.enums.VerificationStatus;
import com.aarovya.lab.enums.LabTestStatus;
import com.aarovya.lab.enums.LabBookingStatus;
import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;
import com.aarovya.lab.enums.SpecimenStatus;

import com.aarovya.lab.repository.LabBookingRepository;
import com.aarovya.lab.repository.SpecimenRepository;
import com.aarovya.lab.repository.LabStaffRepository;

import com.aarovya.payment.entity.Payment;
import com.aarovya.payment.enums.PaymentStatus;

import com.aarovya.appointment.dto.CancelRequest;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.PaginationUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;
import com.aarovya.integration.AuditGateway;
import com.aarovya.notification.service.LabNotificationService;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.security.UserRole;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.TypedQuery;


@Service
@Transactional(readOnly = true)
public class LabBookingService {


    // ==========================================
    // DEPENDENCY DECLARATIONS
    // ==========================================

    private final LabBookingRepository
            labBookingRepository;

    private final SpecimenRepository
            specimenRepository;

    private final LabStaffRepository
            labStaffRepository;

    private final CurrentUserService
            currentUserService;

    private final AuthorizationService
            authorizationService;

    private final IdentityGateway
            identityGateway;

    private final VerificationGateway
            verificationGateway;

    private final AuditGateway
            auditGateway;

    private final LabNotificationService labNotifications;
    private final EntityManager
            entityManager;


    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public LabBookingService(
            LabBookingRepository labBookingRepository,
            SpecimenRepository specimenRepository,
            LabStaffRepository labStaffRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway,
            EntityManager entityManager,
            LabNotificationService labNotifications) {

        this.labBookingRepository =
                labBookingRepository;

        this.specimenRepository =
                specimenRepository;

        this.labStaffRepository =
                labStaffRepository;

        this.currentUserService =
                currentUserService;

        this.authorizationService =
                authorizationService;

        this.identityGateway =
                identityGateway;

        this.verificationGateway =
                verificationGateway;

        this.auditGateway =
                auditGateway;
        this.labNotifications = labNotifications;

        this.entityManager =
                entityManager;
    }


    // ==========================================
    // 1. CREATE LABORATORY BOOKING
    // ==========================================

    @Transactional
    public LabBookingResponse createLabBooking(
            LabBookingRequest request,
            Long requestedPatientId) {

        requireActiveAccount();

        currentUserService.requireAnyRole(
                UserRole.PATIENT,
                UserRole.GUARDIAN);

        ValidationUtils.requireNonNull(
                request,
                "Laboratory booking request");

        ValidationUtils.requirePositiveId(
                request.getTestId(),
                "Laboratory test ID");

        ValidationUtils.requireNonNull(
                request.getBookingTime(),
                "Booking time");

        OffsetDateTime bookingTime =
                DateTimeUtils.toUtc(
                        request.getBookingTime());

        DateTimeUtils.requireFuture(
                bookingTime,
                "Booking time");


        // Resolve authorized patient

        Long patientId =
                resolvePatientId(
                        requestedPatientId,
                        PatientAccessPermission
                            .LAB_BOOKING_MANAGE);


        // Resolve laboratory before locking test

        Long labId =
                entityManager.createQuery(
                    """
                    SELECT t.laboratory.labId
                    FROM LabTest t
                    WHERE t.testId = :testId
                    """,
                    Long.class)
                    .setParameter(
                            "testId",
                            request.getTestId())
                    .getResultList()
                    .stream()
                    .findFirst()
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Laboratory test not found"));


        // Lock laboratory first

        Laboratory laboratory =
                lockLaboratory(labId);

        requireApprovedLaboratory(
                laboratory);


        // Lock laboratory test second

        LabTest labTest =
                entityManager.find(
                        LabTest.class,
                        request.getTestId(),
                        LockModeType.PESSIMISTIC_WRITE);

        if (labTest == null) {

            throw new ResourceNotFoundException(
                    "Laboratory test not found");
        }

        if (!Objects.equals(
                labTest.getLaboratory().getLabId(),
                labId)) {

            throw new ConflictException(
                    "Laboratory test association changed");
        }

        if (labTest.getStatus()
                != LabTestStatus.ACTIVE) {

            throw new ConflictException(
                    "Laboratory test is not active");
        }


        // Capture original test price

        BigDecimal priceAtBooking =
                labTest.getPrice();

        ValidationUtils.requireValidMoney(
                priceAtBooking,
                "Laboratory test price");


        // Recheck time after acquiring locks

        DateTimeUtils.requireFuture(
                bookingTime,
                "Booking time");


        // Prevent identical active booking

        Long duplicateCount =
                entityManager.createQuery(
                    """
                    SELECT COUNT(b)
                    FROM LabBooking b
                    WHERE b.patientId = :patientId
                    AND b.labTest.testId = :testId
                    AND b.bookingTime = :bookingTime
                    AND b.status IN :statuses
                    """,
                    Long.class)

                    .setParameter(
                            "patientId",
                            patientId)

                    .setParameter(
                            "testId",
                            labTest.getTestId())

                    .setParameter(
                            "bookingTime",
                            bookingTime)

                    .setParameter(
                            "statuses",
                            List.of(
                                LabBookingStatus.BOOKED,
                                LabBookingStatus.COLLECTED,
                                LabBookingStatus.PROCESSING))

                    .getSingleResult();

        if (duplicateCount > 0) {

            throw new ConflictException(
                    "An identical active booking already exists");
        }


        // Create laboratory booking

        LabBooking booking =
                new LabBooking(
                        patientId,
                        labTest,
                        bookingTime,
                        priceAtBooking);

        booking.setStatus(
                LabBookingStatus.BOOKED);

        booking.setCreatedAt(
                DateTimeUtils.nowUtc());


        // Save booking

        LabBooking savedBooking =
                labBookingRepository.saveAndFlush(
                        booking);


        // Record audit event

        recordAudit(
                savedBooking,
                "LAB_BOOKING",
                savedBooking.getBookingId(),
                "LAB_BOOKING_CREATED");

        labNotifications.labBookingCreated(savedBooking.getPatientId());
        return toBookingResponse(
                savedBooking);
    }


    // ==========================================
    // 2. GET LABORATORY BOOKINGS
    // ==========================================

    public PageResponse<LabBookingResponse>
            getLabBookings(
                    Long requestedPatientId,
                    Long requestedLabId,
                    LabBookingStatus status,
                    int page,
                    int size) {

        requireActiveAccount();

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size,
                        Sort.by(
                            Sort.Order.desc("createdAt"),
                            Sort.Order.desc("bookingId")));

        if (pageable.getOffset()
                > Integer.MAX_VALUE) {

            throw new BadRequestException(
                    "Requested page offset is too large");
        }


        // Select patient or laboratory scope

        String scopeCondition;

        Long scopeId;

        if (requestedLabId != null) {

            currentUserService.requireRole(
                    UserRole.LABORATORY);

            ValidationUtils.requirePositiveId(
                    requestedLabId,
                    "Laboratory ID");

            if (requestedPatientId != null) {

                throw new BadRequestException(
                        "Select either patient or laboratory scope");
            }

            Laboratory laboratory =
                    entityManager.find(
                            Laboratory.class,
                            requestedLabId);

            if (laboratory == null) {

                throw new ResourceNotFoundException(
                        "Laboratory not found");
            }

            requireLabStaff(
                    laboratory,
                    false,
                    LabStaffRole.MANAGER,
                    LabStaffRole.TECHNICIAN,
                    LabStaffRole.VALIDATOR);

            scopeCondition =
                    "b.labTest.laboratory.labId = :scopeId";

            scopeId = requestedLabId;

        } else {

            scopeId =
                    resolvePatientId(
                            requestedPatientId,
                            PatientAccessPermission
                                .LAB_BOOKING_READ);

            scopeCondition =
                    "b.patientId = :scopeId";
        }


        // Apply optional status filter

        String statusCondition =
                status == null
                    ? ""
                    : " AND b.status = :status";


        // Create booking query

        TypedQuery<LabBooking> query =
                entityManager.createQuery(

                    "SELECT b FROM LabBooking b WHERE "
                    + scopeCondition
                    + statusCondition
                    + " ORDER BY b.createdAt DESC,"
                    + " b.bookingId DESC",

                    LabBooking.class);

        query.setParameter(
                "scopeId",
                scopeId);


        // Create count query

        TypedQuery<Long> countQuery =
                entityManager.createQuery(

                    "SELECT COUNT(b) FROM LabBooking b WHERE "
                    + scopeCondition
                    + statusCondition,

                    Long.class);

        countQuery.setParameter(
                "scopeId",
                scopeId);

        if (status != null) {

            query.setParameter(
                    "status",
                    status);

            countQuery.setParameter(
                    "status",
                    status);
        }


        // Apply pagination

        query.setFirstResult(
                (int) pageable.getOffset());

        query.setMaxResults(
                pageable.getPageSize());


        // Convert records into response DTOs

        List<LabBookingResponse> responses =
                query.getResultList()
                    .stream()
                    .map(this::toBookingResponse)
                    .toList();

        long totalElements =
                countQuery.getSingleResult();

        return PageResponse.from(
                new PageImpl<>(
                        responses,
                        pageable,
                        totalElements));
    }


    // ==========================================
    // 3. GET BOOKING BY ID
    // ==========================================

    public LabBookingResponse getLabBookingById(
            Long bookingId) {

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                bookingId,
                "Laboratory booking ID");

        LabBooking booking =
                labBookingRepository
                    .findById(bookingId)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Laboratory booking not found"));


        // Laboratory staff access

        if (currentUserService.hasRole(
                UserRole.LABORATORY)) {

            requireLabStaff(
                    booking.getLabTest()
                            .getLaboratory(),
                    false,
                    LabStaffRole.MANAGER,
                    LabStaffRole.TECHNICIAN,
                    LabStaffRole.VALIDATOR);

        } else {

            authorizationService
                .requirePatientOrGuardianAccess(
                        booking.getPatientId(),
                        PatientAccessPermission
                            .LAB_BOOKING_READ);
        }

        return toBookingResponse(
                booking);
    }


    // ==========================================
    // 4. CANCEL LABORATORY BOOKING
    // ==========================================

    public java.util.List<SpecimenResponse> getBookingSpecimens(Long bookingId) {
        requireActiveAccount();
        ValidationUtils.requirePositiveId(bookingId, "Laboratory booking ID");
        LabBooking booking = labBookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Laboratory booking not found"));
        requireLabStaff(booking.getLabTest().getLaboratory(), false,
                LabStaffRole.MANAGER, LabStaffRole.TECHNICIAN, LabStaffRole.VALIDATOR);
        return specimenRepository.findByBooking_BookingIdOrderByCollectedAtAsc(bookingId)
                .stream().map(this::toSpecimenResponse).toList();
    }

    @Transactional
    public LabBookingResponse cancelLabBooking(
            Long bookingId,
            CancelRequest request) {

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                bookingId,
                "Laboratory booking ID");

        ValidationUtils.requireNonNull(
                request,
                "Cancellation request");

        ValidationUtils.normalizeRequiredText(
                request.getReason(),
                500,
                "Cancellation reason");


        // Lock booking

        LabBooking booking =
                lockBooking(bookingId);


        // Validate cancellation permission

        if (currentUserService.hasRole(
                UserRole.LABORATORY)) {

            requireLabStaff(
                    booking.getLabTest()
                            .getLaboratory(),
                    true,
                    LabStaffRole.MANAGER);

        } else {

            authorizationService
                .requirePatientOrGuardianAccess(
                        booking.getPatientId(),
                        PatientAccessPermission
                            .LAB_BOOKING_MANAGE);
        }


        // Idempotent cancellation

        if (booking.getStatus()
                == LabBookingStatus.CANCELLED) {

            return toBookingResponse(
                    booking);
        }


        // Cancellation only before collection

        if (booking.getStatus()
                != LabBookingStatus.BOOKED) {

            throw new ConflictException(
                    "Booking cannot be cancelled after collection");
        }


        // Verify that no specimen exists

        Long specimenCount =
                entityManager.createQuery(
                    """
                    SELECT COUNT(s)
                    FROM Specimen s
                    WHERE s.booking.bookingId = :bookingId
                    """,
                    Long.class)
                    .setParameter(
                            "bookingId",
                            bookingId)
                    .getSingleResult();

        if (specimenCount > 0) {

            throw new ConflictException(
                    "Specimen has already been collected");
        }


        // Prevent cancellation with unresolved payment

        requireNoUnresolvedPayment(
                bookingId);


        // Cancel booking

        booking.setStatus(
                LabBookingStatus.CANCELLED);

        LabBooking savedBooking =
                labBookingRepository.saveAndFlush(
                        booking);


        // Record audit

        recordAudit(
                savedBooking,
                "LAB_BOOKING",
                savedBooking.getBookingId(),
                "LAB_BOOKING_CANCELLED");

        labNotifications.labBookingCancelled(savedBooking.getPatientId());
        return toBookingResponse(
                savedBooking);
    }


    // ==========================================
    // 5. COLLECT SPECIMEN
    // ==========================================

    @Transactional
    public SpecimenResponse collectSpecimen(
            Long bookingId,
            SpecimenRequest request) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

        requireActiveAccount();

        ValidationUtils.requirePositiveId(
                bookingId,
                "Laboratory booking ID");

        ValidationUtils.requireNonNull(
                request,
                "Specimen request");


        // Validate specimen code

        String specimenCode =
                ValidationUtils.normalizeRequiredText(
                        request.getSpecimenCode(),
                        100,
                        "Specimen code");

        if (!specimenCode.matches(
                "^[A-Za-z0-9_-]+$")) {

            throw new BadRequestException(
                    "Invalid specimen code format");
        }


        // Validate specimen type

        String specimenType =
                ValidationUtils.normalizeRequiredText(
                        request.getSpecimenType(),
                        50,
                        "Specimen type");


        // Lock laboratory booking

        LabBooking booking =
                lockBooking(bookingId);


        // Validate laboratory staff

        requireLabStaff(
                booking.getLabTest()
                        .getLaboratory(),
                true,
                LabStaffRole.MANAGER,
                LabStaffRole.TECHNICIAN);


        // Validate booking status

        if (booking.getStatus()
                != LabBookingStatus.BOOKED) {

            throw new ConflictException(
                    "Booking is not eligible for specimen collection");
        }


        // Prevent collection before booking time

        OffsetDateTime collectedAt =
                DateTimeUtils.nowUtc();

        if (collectedAt.isBefore(
                booking.getBookingTime())) {

            throw new ConflictException(
                    "Specimen cannot be collected before booking time");
        }


        // Validate successful payment

        requirePaymentCompleted(
                booking);


        // Prevent duplicate specimen code

        Long duplicateCount =
                entityManager.createQuery(
                    """
                    SELECT COUNT(s)
                    FROM Specimen s
                    WHERE s.specimenCode = :code
                    """,
                    Long.class)

                    .setParameter(
                            "code",
                            specimenCode)

                    .getSingleResult();

        if (duplicateCount > 0) {

            throw new ConflictException(
                    "Specimen code already exists");
        }


        // Prevent multiple collections in MVP

        Long existingSpecimens =
                entityManager.createQuery(
                    """
                    SELECT COUNT(s)
                    FROM Specimen s
                    WHERE s.booking.bookingId = :bookingId
                    """,
                    Long.class)

                    .setParameter(
                            "bookingId",
                            bookingId)

                    .getSingleResult();

        if (existingSpecimens > 0) {

            throw new ConflictException(
                    "Specimen already exists for this booking");
        }


        // Create specimen

        Specimen specimen =
                new Specimen(
                        booking,
                        specimenCode,
                        specimenType,
                        currentUserService
                            .getCurrentUserId());

        specimen.setStatus(
                SpecimenStatus.COLLECTED);

        specimen.setCollectedAt(
                collectedAt);


        // Save specimen

        Specimen savedSpecimen =
                specimenRepository.saveAndFlush(
                        specimen);


        // Update booking status

        booking.setStatus(
                LabBookingStatus.COLLECTED);

        labBookingRepository.saveAndFlush(
                booking);


        // Record audit events

        recordAudit(
                booking,
                "SPECIMEN",
                savedSpecimen.getSpecimenId(),
                "SPECIMEN_COLLECTED");

        recordAudit(
                booking,
                "LAB_BOOKING",
                booking.getBookingId(),
                "LAB_BOOKING_COLLECTED");

        labNotifications.specimenCollected(booking.getPatientId());
        return toSpecimenResponse(
                savedSpecimen);
    }


    // ==========================================
    // 6. RESOLVE PATIENT ID
    // ==========================================

    private Long resolvePatientId(
            Long requestedPatientId,
            PatientAccessPermission permission) {

        currentUserService.requireAnyRole(
                UserRole.PATIENT,
                UserRole.GUARDIAN);

        Long patientId =
                requestedPatientId;

        if (patientId == null) {

            if (!currentUserService.hasRole(
                    UserRole.PATIENT)) {

                throw new BadRequestException(
                        "Patient ID is required for guardian access");
            }

            patientId =
                    identityGateway
                        .findPatientIdByUserId(
                            currentUserService
                                .getCurrentUserId())
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Patient profile not found"));
        }

        ValidationUtils.requirePositiveId(
                patientId,
                "Patient ID");

        authorizationService
            .requirePatientOrGuardianAccess(
                    patientId,
                    permission);

        if (!identityGateway.patientExists(
                patientId)) {

            throw new ResourceNotFoundException(
                    "Patient profile not found");
        }

        return patientId;
    }


    // ==========================================
    // 7. LOCK LABORATORY
    // ==========================================

    private Laboratory lockLaboratory(
            Long labId) {

        Laboratory laboratory =
                entityManager.find(
                        Laboratory.class,
                        labId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (laboratory == null) {

            throw new ResourceNotFoundException(
                    "Laboratory not found");
        }

        return laboratory;
    }


    // ==========================================
    // 8. LOCK LABORATORY BOOKING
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
    // 9. VALIDATE LABORATORY APPROVAL
    // ==========================================

    private void requireApprovedLaboratory(
            Laboratory laboratory) {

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
    // 10. VALIDATE LABORATORY STAFF
    // ==========================================

    private void requireLabStaff(
            Laboratory laboratory,
            boolean lockMembership,
            LabStaffRole... allowedRoles) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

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

        requireApprovedLaboratory(
                laboratory);
    }


    // ==========================================
    // 11. VERIFY SUCCESSFUL PAYMENT
    // ==========================================

    private void requirePaymentCompleted(
            LabBooking booking) {

        BigDecimal expectedAmount =
                booking.getPriceAtBooking();

        ValidationUtils.requireValidMoney(
                expectedAmount,
                "Booking price");


        // Free laboratory test

        if (expectedAmount.signum() == 0) {

            return;
        }


        // Retrieve successful payment

        List<Payment> payments =
                entityManager.createQuery(
                    """
                    SELECT p
                    FROM Payment p
                    WHERE p.labBooking.bookingId = :bookingId
                    AND p.status = :status
                    """,
                    Payment.class)

                    .setParameter(
                            "bookingId",
                            booking.getBookingId())

                    .setParameter(
                            "status",
                            PaymentStatus.SUCCESS)

                    .setLockMode(
                            LockModeType.PESSIMISTIC_WRITE)

                    .getResultList();

        if (payments.size() != 1) {

            throw new ConflictException(
                    "Successful payment is required");
        }

        Payment payment =
                payments.getFirst();

        if (payment.getAmount() == null

                || payment.getAmount()
                    .compareTo(expectedAmount) != 0

                || !"INR".equals(
                        payment.getCurrency())

                || payment.getProviderReference() == null

                || payment.getProviderReference().isBlank()) {

            throw new ConflictException(
                    "Payment details do not match booking");
        }
    }


    // ==========================================
    // 12. CHECK UNRESOLVED PAYMENTS
    // ==========================================

    private void requireNoUnresolvedPayment(
            Long bookingId) {

        List<Payment> payments =
                entityManager.createQuery(
                    """
                    SELECT p
                    FROM Payment p
                    WHERE p.labBooking.bookingId = :bookingId
                    AND p.status IN :statuses
                    """,
                    Payment.class)

                    .setParameter(
                            "bookingId",
                            bookingId)

                    .setParameter(
                            "statuses",
                            List.of(
                                PaymentStatus.PENDING,
                                PaymentStatus.SUCCESS))

                    .setLockMode(
                            LockModeType.PESSIMISTIC_WRITE)

                    .getResultList();

        if (!payments.isEmpty()) {

            throw new ConflictException(
                    "Payment must be resolved before cancellation");
        }
    }


    // ==========================================
    // 13. VALIDATE ACTIVE ACCOUNT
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
    // 14. RECORD AUDIT EVENT
    // ==========================================

    private void recordAudit(
            LabBooking booking,
            String resourceType,
            Long resourceId,
            String action) {

        auditGateway.record(

                currentUserService.getCurrentUserId(),

                booking.getPatientId(),

                resourceType,

                resourceId,

                action,

                AuditGateway.Outcome.SUCCESS,

                null);
    }


    // ==========================================
    // 15. BOOKING ENTITY TO DTO
    // ==========================================

    private LabBookingResponse toBookingResponse(
            LabBooking booking) {

        LabTest test =
                booking.getLabTest();

        Laboratory laboratory =
                test.getLaboratory();

        return new LabBookingResponse(

                booking.getBookingId(),

                booking.getPatientId(),

                test.getTestId(),

                laboratory.getLabId(),

                laboratory.getLabName(),

                test.getTestName(),

                booking.getBookingTime(),

                booking.getPriceAtBooking(),

                booking.getStatus(),

                booking.getCreatedAt());
    }


    // ==========================================
    // 16. SPECIMEN ENTITY TO DTO
    // ==========================================

    private SpecimenResponse toSpecimenResponse(
            Specimen specimen) {

        return new SpecimenResponse(

                specimen.getSpecimenId(),

                specimen.getBooking()
                        .getBookingId(),

                specimen.getSpecimenCode(),

                specimen.getSpecimenType(),

                specimen.getCollectedBy(),

                specimen.getCollectedAt(),

                specimen.getStatus());
    }

}
