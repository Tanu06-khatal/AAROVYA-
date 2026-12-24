package com.aarovya.integration;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.appointment.repository.AppointmentRepository;
import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.doctor.repository.DoctorProfileRepository;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.security.PatientAccessPermission;
import com.aarovya.services.AuthorizationService;
import com.aarovya.services.AuditLogService;

@Service
@Transactional(readOnly = true)
public class SharedIdentityGateway implements IdentityGateway, PatientAccessGateway, AuditGateway {
    private final UserDao users;
    private final PatientProfileDao patients;
    private final AuthorizationService authorization;
    private final AuditLogService audit;
    private final DoctorProfileRepository doctors;
    private final AppointmentRepository appointments;

    public SharedIdentityGateway(UserDao users, PatientProfileDao patients, AuthorizationService authorization,
            AuditLogService audit, DoctorProfileRepository doctors, AppointmentRepository appointments) {
        this.users = users;
        this.patients = patients;
        this.authorization = authorization;
        this.audit = audit;
        this.doctors = doctors;
        this.appointments = appointments;
    }

    @Override
    public Optional<String> findActiveDoctorName(Long userId) {
        return userId == null ? Optional.empty() : users.findById(userId)
                .filter(user -> "ACTIVE".equals(user.getStatus()) && user.getRoles().stream().anyMatch(role -> "DOCTOR".equals(role.getRoleName())))
                .map(User::getFullName);
    }

    @Override
    public boolean userExists(Long userId) {
        return userId != null && users.existsById(userId);
    }

    @Override
    public boolean isUserActive(Long userId) {
        return userId != null && users.findById(userId).map(user -> "ACTIVE".equals(user.getStatus())).orElse(false);
    }

    @Override
    public boolean hasRole(Long userId, String roleName) {
        return userId != null && users.findById(userId).filter(user -> "ACTIVE".equals(user.getStatus()))
                .map(user -> user.getRoles().stream().anyMatch(role -> roleName.equals(role.getRoleName())))
                .orElse(false);
    }

    public Optional<PatientProfile> activePatient(Long patientId) {
        return patientId == null ? Optional.empty() : patients.findById(patientId)
                .filter(patient -> "ACTIVE".equals(patient.getStatus()));
    }

    @Override
    public boolean patientExists(Long patientId) {
        return activePatient(patientId).isPresent();
    }

    @Override
    public Optional<Long> findPatientIdByUserId(Long userId) {
        return userId == null ? Optional.empty() : patients.findByUser_UserId(userId)
                .filter(patient -> "ACTIVE".equals(patient.getStatus())).map(PatientProfile::getPatientProfileId);
    }

    @Override
    public Optional<Long> findUserIdByPatientId(Long patientId) {
        return activePatient(patientId).map(PatientProfile::getUser).map(User::getUserId);
    }

    @Override
    public boolean isPatientOwner(Long userId, Long patientId) {
        return activePatient(patientId).map(patient -> authorization.isOwner(patient, userId)).orElse(false);
    }

    @Override
    public boolean hasGuardianAccess(Long userId, Long patientId, PatientAccessPermission permission) {
        return permission != null && isVerifiedGuardian(userId, patientId);
    }

    public boolean isVerifiedGuardian(Long userId, Long patientId) {
        return isUserActive(userId) && activePatient(patientId)
                .map(patient -> authorization.isVerifiedGuardian(patient, userId)).orElse(false);
    }

    public boolean isVerifiedDoctor(Long userId) {
        return hasRole(userId, "DOCTOR") && doctors.findByUserId(userId)
                .filter(doctor -> doctor.getVerificationStatus() == com.aarovya.doctor.enums.VerificationStatus.APPROVED)
                .isPresent();
    }

    @Override
    public boolean hasDoctorAccess(Long userId, Long patientId, PatientAccessPermission permission) {
        if (permission == null || !patientExists(patientId) || !isVerifiedDoctor(userId)) {
            return false;
        }
        List<AppointmentStatus> statuses = switch (permission) {
            case APPOINTMENT_READ, APPOINTMENT_MANAGE -> List.of(AppointmentStatus.REQUESTED, AppointmentStatus.CONFIRMED,
                    AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW);
            case CONSULTATION_READ, PRESCRIPTION_READ -> List.of(AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED);
            case CONSULTATION_PARTICIPATE -> List.of(AppointmentStatus.CONFIRMED);
            default -> List.of();
        };
        return !statuses.isEmpty() && appointments.existsByPatientIdAndAvailability_Doctor_UserIdAndStatusIn(
                patientId, userId, statuses);
    }

    @Override
    @Transactional
    public void record(Long actorId, Long patientId, String resourceType, Long resourceId, String action,
            Outcome outcome, String reasonCode) {
        if (outcome == Outcome.SUCCESS) {
            audit.logSuccess(actorId, patientId, resourceType, resourceId, action, null);
        } else {
            audit.logDenied(actorId, patientId, resourceType, resourceId, action, null);
        }
    }
}
