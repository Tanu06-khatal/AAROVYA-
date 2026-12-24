
package com.aarovya.doctor.service;

import java.math.BigDecimal;
import java.util.Objects;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.PaginationUtils;
import com.aarovya.common.util.ValidationUtils;

import com.aarovya.doctor.dto.DoctorProfileRequest;
import com.aarovya.doctor.dto.DoctorProfileUpdateRequest;
import com.aarovya.doctor.dto.DoctorProfileResponse;

import com.aarovya.doctor.entity.DoctorProfile;
import com.aarovya.doctor.enums.VerificationStatus;
import com.aarovya.doctor.repository.DoctorProfileRepository;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;
import com.aarovya.integration.AuditGateway;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.UserRole;


@Service
@Transactional(readOnly = true)
public class DoctorService {

    private final DoctorProfileRepository doctorProfileRepository;

    private final CurrentUserService currentUserService;

    private final AuthorizationService authorizationService;

    private final IdentityGateway identityGateway;

    private final VerificationGateway verificationGateway;

    private final AuditGateway auditGateway;


    // Constructor injection

    public DoctorService(
            DoctorProfileRepository doctorProfileRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway) {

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
    // 1. REGISTER DOCTOR PROFILE
    // ==========================================

    @Transactional
    public DoctorProfileResponse createDoctorProfile(
            DoctorProfileRequest request) {

        currentUserService.requireRole(
                UserRole.DOCTOR);

        Long userId =
                currentUserService.getCurrentUserId();

        requireActiveAccount(userId);

        ValidationUtils.requireNonNull(
                request,
                "Doctor profile request");

        if (doctorProfileRepository
                .existsByUserId(userId)) {

            throw new ConflictException(
                    "Doctor profile already exists");
        }

        String specialization =
                ValidationUtils.normalizeRequiredText(
                        request.getSpecialization(),
                        100,
                        "Specialization");

        String qualification =
                ValidationUtils.normalizeRequiredText(
                        request.getQualification(),
                        200,
                        "Qualification");

        String registrationNumber =
                ValidationUtils.normalizeRequiredText(
                        request.getRegistrationNumber(),
                        100,
                        "Registration number");

        ValidationUtils.requireNonNegative(
                request.getExperienceYears(),
                "Experience years");

        ValidationUtils.requireValidMoney(
                request.getConsultationFee(),
                "Consultation fee");

        if (doctorProfileRepository
                .existsByRegistrationNumber(
                        registrationNumber)) {

            throw new ConflictException(
                    "Registration number already exists");
        }

        DoctorProfile doctor = new DoctorProfile(
                userId,
                specialization,
                qualification,
                registrationNumber,
                request.getExperienceYears(),
                request.getConsultationFee());

        doctor.setVerificationStatus(
                VerificationStatus.PENDING);

        DoctorProfile savedDoctor =
                doctorProfileRepository.saveAndFlush(
                        doctor);

        auditGateway.record(
                userId,
                null,
                "DOCTOR_PROFILE",
                savedDoctor.getDoctorId(),
                "DOCTOR_PROFILE_CREATED",
                AuditGateway.Outcome.SUCCESS,
                null);

        return toResponse(savedDoctor);
    }


    // ==========================================
    // 2. UPDATE OWN DOCTOR PROFILE
    // ==========================================

    @Transactional
    public DoctorProfileResponse updateDoctorProfile(
            DoctorProfileUpdateRequest request) {

        currentUserService.requireRole(
                UserRole.DOCTOR);

        Long userId =
                currentUserService.getCurrentUserId();

        requireActiveAccount(userId);

        ValidationUtils.requireNonNull(
                request,
                "Doctor profile update request");

        DoctorProfile doctor =
                findDoctorByUserId(userId);

        authorizationService.requireDoctorOwnership(
                doctor);

        if (request.getSpecialization() == null
                && request.getQualification() == null
                && request.getExperienceYears() == null
                && request.getConsultationFee() == null) {

            throw new BadRequestException(
                    "At least one update field is required");
        }


        // Update specialization

        if (request.getSpecialization() != null) {

            String specialization =
                    ValidationUtils.normalizeRequiredText(
                            request.getSpecialization(),
                            100,
                            "Specialization");

            requireCredentialChangeAllowed(
                    doctor,
                    doctor.getSpecialization(),
                    specialization);

            doctor.setSpecialization(
                    specialization);
        }


        // Update qualification

        if (request.getQualification() != null) {

            String qualification =
                    ValidationUtils.normalizeRequiredText(
                            request.getQualification(),
                            200,
                            "Qualification");

            requireCredentialChangeAllowed(
                    doctor,
                    doctor.getQualification(),
                    qualification);

            doctor.setQualification(
                    qualification);
        }


        // Update experience

        if (request.getExperienceYears() != null) {

            ValidationUtils.requireNonNegative(
                    request.getExperienceYears(),
                    "Experience years");

            if (doctor.getVerificationStatus()
                    == VerificationStatus.APPROVED
                    && !Objects.equals(
                        doctor.getExperienceYears(),
                        request.getExperienceYears())) {

                throw new ConflictException(
                        "Experience changes require re-verification");
            }

            doctor.setExperienceYears(
                    request.getExperienceYears());
        }


        // Update consultation fee

        if (request.getConsultationFee() != null) {

            BigDecimal consultationFee =
                    request.getConsultationFee();

            ValidationUtils.requireValidMoney(
                    consultationFee,
                    "Consultation fee");

            doctor.setConsultationFee(
                    consultationFee);
        }

        DoctorProfile updatedDoctor =
                doctorProfileRepository.saveAndFlush(
                        doctor);

        auditGateway.record(
                userId,
                null,
                "DOCTOR_PROFILE",
                updatedDoctor.getDoctorId(),
                "DOCTOR_PROFILE_UPDATED",
                AuditGateway.Outcome.SUCCESS,
                null);

        return toResponse(updatedDoctor);
    }


    // ==========================================
    // 3. GET APPROVED DOCTORS
    // ==========================================

    public PageResponse<DoctorProfileResponse> getDoctors(
            String specialization,
            int page,
            int size) {

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size,
                        Sort.by(
                            Sort.Order.desc("createdAt"),
                            Sort.Order.desc("doctorId")));

        Page<DoctorProfile> doctors;

        if (specialization == null
                || specialization.isBlank()) {

            doctors = doctorProfileRepository
                    .findByVerificationStatus(
                            VerificationStatus.APPROVED,
                            pageable);

        } else {

            String normalizedSpecialization =
                    ValidationUtils.normalizeRequiredText(
                            specialization,
                            100,
                            "Specialization");

            doctors = doctorProfileRepository
                    .findBySpecializationContainingIgnoreCaseAndVerificationStatus(
                            normalizedSpecialization,
                            VerificationStatus.APPROVED,
                            pageable);
        }

        // Reject inconsistent or stale approval data.
        // Do not expose an unverified doctor.

        for (DoctorProfile doctor : doctors.getContent()) {

            requireAuthoritativeApproval(doctor);
        }

        Page<DoctorProfileResponse> responsePage =
                doctors.map(this::toResponse);

        return PageResponse.from(responsePage);
    }


    // ==========================================
    // 4. GET APPROVED DOCTOR BY ID
    // ==========================================

    public DoctorProfileResponse getMyDoctorProfile() {
        currentUserService.requireRole(UserRole.DOCTOR);
        Long userId = currentUserService.getCurrentUserId();
        requireActiveAccount(userId);
        return toResponse(findDoctorByUserId(userId));
    }

    public DoctorProfileResponse getDoctorById(
            Long doctorId) {

        ValidationUtils.requirePositiveId(
                doctorId,
                "Doctor ID");

        DoctorProfile doctor =
                doctorProfileRepository
                        .findByDoctorIdAndVerificationStatus(
                                doctorId,
                                VerificationStatus.APPROVED)
                        .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Doctor not found"));

        requireAuthoritativeApproval(doctor);

        return toResponse(doctor);
    }


    // ==========================================
    // 5. INTERNAL DOCTOR PROFILE LOOKUP
    // ==========================================

    private DoctorProfile findDoctorByUserId(
            Long userId) {

        return doctorProfileRepository
                .findByUserId(userId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Doctor profile not found"));
    }


    // ==========================================
    // 6. ACTIVE ACCOUNT VALIDATION
    // ==========================================

    private void requireActiveAccount(
            Long userId) {

        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }
    }


    // ==========================================
    // 7. CREDENTIAL CHANGE VALIDATION
    // ==========================================

    private void requireCredentialChangeAllowed(
            DoctorProfile doctor,
            String oldValue,
            String newValue) {

        if (doctor.getVerificationStatus()
                == VerificationStatus.APPROVED
                && !Objects.equals(
                        oldValue,
                        newValue)) {

            throw new ConflictException(
                    "Credential changes require re-verification");
        }
    }


    // ==========================================
    // 8. AUTHORITATIVE VERIFICATION
    // ==========================================

    private void requireAuthoritativeApproval(
            DoctorProfile doctor) {

        if (doctor.getVerificationStatus()
                != VerificationStatus.APPROVED
                || !verificationGateway.isDoctorApproved(
                        doctor.getDoctorId())) {

            throw new ResourceNotFoundException(
                    "Doctor not found");
        }
    }


    // ==========================================
    // 9. ENTITY TO DTO MAPPING
    // ==========================================

    private DoctorProfileResponse toResponse(
            DoctorProfile doctor) {

        DoctorProfileResponse response = new DoctorProfileResponse(
                doctor.getDoctorId(),
                doctor.getSpecialization(),
                doctor.getQualification(),
                doctor.getRegistrationNumber(),
                doctor.getExperienceYears(),
                doctor.getConsultationFee(),
                doctor.getVerificationStatus(),
                doctor.getCreatedAt());
        identityGateway.findActiveDoctorName(doctor.getUserId()).ifPresent(response::setFullName);
        return response;
    }

}
