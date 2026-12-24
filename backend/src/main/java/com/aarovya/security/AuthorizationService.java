
package com.aarovya.security;

import java.util.Objects;

import org.springframework.stereotype.Service;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ForbiddenException;

import com.aarovya.integration.PatientAccessGateway;

import com.aarovya.doctor.entity.DoctorProfile;

import com.aarovya.appointment.entity.Appointment;

import com.aarovya.lab.entity.Laboratory;
import com.aarovya.lab.entity.LabStaff;

import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;


@Service
public class AuthorizationService {

    private final CurrentUserService currentUserService;

    private final PatientAccessGateway patientAccessGateway;


    // Constructor injection

    public AuthorizationService(
            CurrentUserService currentUserService,
            PatientAccessGateway patientAccessGateway) {

        this.currentUserService = currentUserService;

        this.patientAccessGateway = patientAccessGateway;
    }


    // ==========================================
    // 1. COMMON ID VALIDATION
    // ==========================================

    private void validateId(
            Long id,
            String fieldName) {

        if (id == null || id <= 0) {

            throw new BadRequestException(
                    fieldName + " must be a positive ID");
        }
    }


    // ==========================================
    // 2. USER OWNERSHIP
    // ==========================================

    public void requireUserOwnership(
            Long ownerUserId) {

        validateId(ownerUserId, "Owner user ID");

        currentUserService.requireCurrentUser(
                ownerUserId);
    }


    // ==========================================
    // 3. PATIENT OWNERSHIP
    // ==========================================

    public void requirePatientOwnership(
            Long patientId) {

        validateId(patientId, "Patient ID");

        currentUserService.requireRole(
                UserRole.PATIENT);

        Long userId =
                currentUserService.getCurrentUserId();

        boolean authorized =
                patientAccessGateway.isPatientOwner(
                        userId,
                        patientId);

        if (!authorized) {

            throw new ForbiddenException(
                    "Patient access denied");
        }
    }


    // ==========================================
    // 4. PATIENT OR GUARDIAN ACCESS
    // ==========================================

    public void requirePatientOrGuardianAccess(
            Long patientId,
            PatientAccessPermission permission) {

        validateId(patientId, "Patient ID");

        Objects.requireNonNull(
                permission,
                "Patient access permission is required");

        AuthenticatedUser user =
                currentUserService.getCurrentUser();

        if (user.hasRole(UserRole.PATIENT)
                && patientAccessGateway.isPatientOwner(
                        user.getUserId(),
                        patientId)) {

            return;
        }

        if (user.hasRole(UserRole.GUARDIAN)
                && patientAccessGateway.hasGuardianAccess(
                        user.getUserId(),
                        patientId,
                        permission)) {

            return;
        }

        throw new ForbiddenException(
                "Patient access denied");
    }


    // ==========================================
    // 5. DOCTOR PROFILE OWNERSHIP
    // ==========================================

    public void requireDoctorOwnership(
            DoctorProfile doctor) {

        currentUserService.requireRole(
                UserRole.DOCTOR);

        if (doctor == null) {

            throw new ForbiddenException(
                    "Doctor access denied");
        }

        Long userId =
                currentUserService.getCurrentUserId();

        if (!Objects.equals(
                doctor.getUserId(),
                userId)) {

            throw new ForbiddenException(
                    "Doctor access denied");
        }
    }


    // ==========================================
    // 6. APPROVED DOCTOR OWNERSHIP
    // ==========================================

    public void requireApprovedDoctor(
            DoctorProfile doctor) {

        requireDoctorOwnership(doctor);

        if (doctor.getVerificationStatus()
                != com.aarovya.doctor.enums
                        .VerificationStatus.APPROVED) {

            throw new ForbiddenException(
                    "Approved doctor profile is required");
        }
    }


    // ==========================================
    // 7. DOCTOR ASSIGNMENT
    // ==========================================

    public void requireAssignedDoctor(
            Appointment appointment) {

        currentUserService.requireRole(
                UserRole.DOCTOR);

        if (appointment == null
                || appointment.getAvailability() == null
                || appointment.getAvailability()
                        .getDoctor() == null) {

            throw new ForbiddenException(
                    "Appointment access denied");
        }

        DoctorProfile doctor =
                appointment.getAvailability()
                        .getDoctor();

        requireApprovedDoctor(doctor);
    }


    // ==========================================
    // 8. DOCTOR PATIENT AUTHORIZATION
    // ==========================================

    public void requireDoctorPatientAccess(
            Appointment appointment,
            PatientAccessPermission permission) {

        requireAssignedDoctor(appointment);

        Objects.requireNonNull(
                permission,
                "Patient access permission is required");

        Long userId =
                currentUserService.getCurrentUserId();

        Long patientId =
                appointment.getPatientId();

        validateId(patientId, "Patient ID");

        boolean authorized =
                patientAccessGateway.hasDoctorAccess(
                        userId,
                        patientId,
                        permission);

        if (!authorized) {

            throw new ForbiddenException(
                    "Doctor patient access denied");
        }
    }


    // ==========================================
    // 9. APPOINTMENT ACCESS
    // ==========================================

    public void requireAppointmentAccess(
            Appointment appointment,
            PatientAccessPermission permission) {

        if (appointment == null) {

            throw new ForbiddenException(
                    "Appointment access denied");
        }

        requirePatientOrGuardianAccess(
                appointment.getPatientId(),
                permission);
    }


    // ==========================================
    // 10. LABORATORY OWNERSHIP
    // ==========================================

    public void requireLaboratoryOwnership(
            Laboratory laboratory) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

        if (laboratory == null) {

            throw new ForbiddenException(
                    "Laboratory access denied");
        }

        Long userId =
                currentUserService.getCurrentUserId();

        if (!Objects.equals(
                laboratory.getOwnerId(),
                userId)) {

            throw new ForbiddenException(
                    "Laboratory access denied");
        }
    }


    // ==========================================
    // 11. ACTIVE LAB STAFF VALIDATION
    // ==========================================

    public void requireActiveLabStaff(
            LabStaff staff,
            Long laboratoryId) {

        currentUserService.requireRole(
                UserRole.LABORATORY);

        validateId(
                laboratoryId,
                "Laboratory ID");

        if (staff == null
                || staff.getLaboratory() == null) {

            throw new ForbiddenException(
                    "Laboratory staff access denied");
        }

        Long userId =
                currentUserService.getCurrentUserId();

        if (!Objects.equals(
                staff.getUserId(),
                userId)) {

            throw new ForbiddenException(
                    "Laboratory staff access denied");
        }

        if (!Objects.equals(
                staff.getLaboratory().getLabId(),
                laboratoryId)) {

            throw new ForbiddenException(
                    "Laboratory staff access denied");
        }

        if (staff.getStatus()
                != LabStaffStatus.ACTIVE) {

            throw new ForbiddenException(
                    "Active laboratory membership is required");
        }
    }


    // ==========================================
    // 12. LAB STAFF ROLE VALIDATION
    // ==========================================

    public void requireLabStaffRole(
            LabStaff staff,
            Long laboratoryId,
            LabStaffRole... allowedRoles) {

        requireActiveLabStaff(
                staff,
                laboratoryId);

        if (allowedRoles != null) {

            for (LabStaffRole allowedRole
                    : allowedRoles) {

                if (allowedRole != null
                        && staff.getStaffRole()
                            == allowedRole) {

                    return;
                }
            }
        }

        throw new ForbiddenException(
                "Required laboratory staff permission is missing");
    }


    // ==========================================
    // 13. APPROVED LAB STAFF VALIDATION
    // ==========================================

    public void requireApprovedLabStaff(
            LabStaff staff,
            Long laboratoryId,
            LabStaffRole... allowedRoles) {

        requireLabStaffRole(
                staff,
                laboratoryId,
                allowedRoles);

        if (staff.getLaboratory()
                .getVerificationStatus()
                != com.aarovya.lab.enums
                        .VerificationStatus.APPROVED) {

            throw new ForbiddenException(
                    "Approved laboratory is required");
        }
    }


    // ==========================================
    // 14. SEPARATION OF DUTIES
    // ==========================================

    public void requireDifferentUser(
            Long previousActorId) {

        validateId(
                previousActorId,
                "Previous actor ID");

        Long currentUserId =
                currentUserService.getCurrentUserId();

        if (Objects.equals(
                currentUserId,
                previousActorId)) {

            throw new ForbiddenException(
                    "Operation requires a different authorized user");
        }
    }

}
