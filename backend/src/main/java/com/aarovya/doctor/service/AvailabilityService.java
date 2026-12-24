
package com.aarovya.doctor.service;

import java.time.OffsetDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.PaginationUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.doctor.dto.AvailabilityRequest;
import com.aarovya.doctor.dto.AvailabilityResponse;

import com.aarovya.doctor.entity.DoctorAvailability;
import com.aarovya.doctor.entity.DoctorProfile;

import com.aarovya.doctor.enums.AvailabilityStatus;
import com.aarovya.doctor.enums.VerificationStatus;

import com.aarovya.doctor.repository.DoctorAvailabilityRepository;
import com.aarovya.doctor.repository.DoctorProfileRepository;

import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.AuditGateway;
import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;

import com.aarovya.security.AuthorizationService;
import com.aarovya.security.CurrentUserService;
import com.aarovya.security.UserRole;


@Service
@Transactional(readOnly = true)
public class AvailabilityService {

    private final DoctorAvailabilityRepository
            availabilityRepository;

    private final DoctorProfileRepository
            doctorProfileRepository;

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


    // Constructor injection

    public AvailabilityService(
            DoctorAvailabilityRepository availabilityRepository,
            DoctorProfileRepository doctorProfileRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway) {

        this.availabilityRepository =
                availabilityRepository;

        this.doctorProfileRepository =
                doctorProfileRepository;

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
    }


    // ==========================================
    // 1. CREATE DOCTOR AVAILABILITY
    // ==========================================

    @Transactional
    public AvailabilityResponse createAvailability(
            AvailabilityRequest request) {

        currentUserService.requireRole(
                UserRole.DOCTOR);

        Long userId =
                currentUserService.getCurrentUserId();

        requireActiveAccount(userId);

        ValidationUtils.requireNonNull(
                request,
                "Availability request");

        DoctorProfile doctor =
                doctorProfileRepository
                        .findByUserId(userId)
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Doctor profile not found"));

        authorizationService.requireApprovedDoctor(
                doctor);

        requireAuthoritativeApproval(doctor);

        ValidationUtils.requireNonNull(
                request.getConsultationMode(),
                "Consultation mode");


        // Validate timestamps

        DateTimeUtils.requireValidTimeRange(
                request.getStartTime(),
                request.getEndTime());

        DateTimeUtils.requireFuture(
                request.getStartTime(),
                "Start time");

        OffsetDateTime startTime =
                DateTimeUtils.toUtc(
                        request.getStartTime());

        OffsetDateTime endTime =
                DateTimeUtils.toUtc(
                        request.getEndTime());


        // Check overlapping availability

        long overlappingSlots =
                availabilityRepository
                        .countActiveOverlappingSlots(
                                doctor.getDoctorId(),
                                startTime,
                                endTime,
                                AvailabilityStatus.CANCELLED);

        if (overlappingSlots > 0) {

            throw new ConflictException(
                    "Availability overlaps an existing slot");
        }


        // Create availability entity

        DoctorAvailability availability =
                new DoctorAvailability(
                        doctor,
                        startTime,
                        endTime,
                        request.getConsultationMode());

        availability.setStatus(
                AvailabilityStatus.AVAILABLE);


        // Persist availability

        DoctorAvailability savedAvailability =
                availabilityRepository.saveAndFlush(
                        availability);


        // Record audit event

        auditGateway.record(
                userId,
                null,
                "DOCTOR_AVAILABILITY",
                savedAvailability.getAvailabilityId(),
                "AVAILABILITY_CREATED",
                AuditGateway.Outcome.SUCCESS,
                null);


        // Return response

        return toResponse(savedAvailability);
    }


    // ==========================================
    // 2. GET FUTURE AVAILABLE SLOTS
    // ==========================================

    public PageResponse<AvailabilityResponse>
            getDoctorAvailability(
                    Long doctorId,
                    int page,
                    int size) {

        ValidationUtils.requirePositiveId(
                doctorId,
                "Doctor ID");

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size,
                        Sort.by(
                            Sort.Order.asc("startTime"),
                            Sort.Order.asc("availabilityId")));


        // Retrieve approved doctor

        DoctorProfile doctor =
                doctorProfileRepository
                        .findByDoctorIdAndVerificationStatus(
                                doctorId,
                                VerificationStatus.APPROVED)
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Doctor not found"));


        // Check authoritative approval

        if (!verificationGateway.isDoctorApproved(
                doctor.getDoctorId())) {

            throw new ResourceNotFoundException(
                    "Doctor not found");
        }


        // Retrieve future AVAILABLE slots

        OffsetDateTime currentTime =
                DateTimeUtils.nowUtc();

        Page<DoctorAvailability> availableSlots =
                availabilityRepository
                    .findByDoctor_DoctorIdAndStatusAndStartTimeAfter(
                            doctorId,
                            AvailabilityStatus.AVAILABLE,
                            currentTime,
                            pageable);


        // Convert entity page into DTO page

        Page<AvailabilityResponse> responsePage =
                availableSlots.map(this::toResponse);

        return PageResponse.from(responsePage);
    }


    // ==========================================
    // 3. CANCEL DOCTOR AVAILABILITY
    // ==========================================

    @Transactional
    public void cancelAvailability(
            Long availabilityId) {

        currentUserService.requireRole(
                UserRole.DOCTOR);

        Long userId =
                currentUserService.getCurrentUserId();

        requireActiveAccount(userId);

        ValidationUtils.requirePositiveId(
                availabilityId,
                "Availability ID");


        // Lock availability row

        DoctorAvailability availability =
                availabilityRepository
                        .findByIdForUpdate(
                                availabilityId)
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Availability not found"));


        // Verify doctor ownership

        authorizationService.requireDoctorOwnership(
                availability.getDoctor());


        // Repeated cancellation is idempotent

        if (availability.getStatus()
                == AvailabilityStatus.CANCELLED) {

            return;
        }


        // Booked slots require appointment cancellation

        if (availability.getStatus()
                == AvailabilityStatus.BOOKED) {

            throw new ConflictException(
                    "Booked availability cannot be cancelled directly");
        }


        // Only AVAILABLE slots can be cancelled

        if (availability.getStatus()
                != AvailabilityStatus.AVAILABLE) {

            throw new ConflictException(
                    "Availability cannot be cancelled");
        }


        // Prevent cancellation of past slots

        if (!availability.getStartTime()
                .isAfter(DateTimeUtils.nowUtc())) {

            throw new ConflictException(
                    "Past availability cannot be cancelled");
        }


        // Update availability status

        availability.setStatus(
                AvailabilityStatus.CANCELLED);

        availabilityRepository.saveAndFlush(
                availability);


        // Record audit event

        auditGateway.record(
                userId,
                null,
                "DOCTOR_AVAILABILITY",
                availability.getAvailabilityId(),
                "AVAILABILITY_CANCELLED",
                AuditGateway.Outcome.SUCCESS,
                null);
    }


    // ==========================================
    // 4. ACTIVE ACCOUNT VALIDATION
    // ==========================================

    private void requireActiveAccount(
            Long userId) {

        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }
    }


    // ==========================================
    // 5. AUTHORITATIVE DOCTOR APPROVAL
    // ==========================================

    private void requireAuthoritativeApproval(
            DoctorProfile doctor) {

        if (doctor.getVerificationStatus()
                != VerificationStatus.APPROVED
                || !verificationGateway.isDoctorApproved(
                        doctor.getDoctorId())) {

            throw new ForbiddenException(
                    "Approved doctor profile is required");
        }
    }


    // ==========================================
    // 6. ENTITY TO DTO MAPPING
    // ==========================================

    private AvailabilityResponse toResponse(
            DoctorAvailability availability) {

        return new AvailabilityResponse(
                availability.getAvailabilityId(),
                availability.getDoctor().getDoctorId(),
                availability.getStartTime(),
                availability.getEndTime(),
                availability.getConsultationMode(),
                availability.getStatus());
    }

}
