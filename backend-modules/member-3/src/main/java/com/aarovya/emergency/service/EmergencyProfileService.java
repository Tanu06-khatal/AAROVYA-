package com.aarovya.emergency.service;

import java.time.OffsetDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.emergency.dto.request.EmergencyProfileRequest;
import com.aarovya.emergency.dto.response.EmergencyProfileResponse;
import com.aarovya.emergency.entity.EmergencyProfile;
import com.aarovya.emergency.repository.EmergencyProfileRepository;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;

@Service
@Transactional
public class EmergencyProfileService {

    private final EmergencyProfileRepository profiles;
    private final EmergencyAuthorization authorization;

    public EmergencyProfileService(EmergencyProfileRepository profiles, EmergencyAuthorization authorization) {
        this.profiles = profiles;
        this.authorization = authorization;
    }

    public EmergencyProfileResponse getProfile(Long patientId, String requestId) {
        validateId(patientId);
        Long actor = authorization.currentActor();
        authorization.requirePatientAccess(actor, patientId, "EMERGENCY_PROFILE", null,
                RecordPermission.EMERGENCY_PROFILE_READ, requestId);

        EmergencyProfile profile = profiles.findByPatientId(patientId).orElseThrow(() -> {
            authorization.audit(actor, patientId, "EMERGENCY_PROFILE", null, "EMERGENCY_PROFILE_READ", "DENIED",
                    "Missing resource", requestId);
            return new RecordException(HttpStatus.NOT_FOUND, "EMERGENCY_PROFILE_NOT_FOUND", "Emergency profile not found.");
        });
        authorization.audit(actor, patientId, "EMERGENCY_PROFILE", profile.getEmergencyProfileId(),
                "EMERGENCY_PROFILE_READ", "ALLOWED", null, requestId);
        return toResponse(profile);
    }

    public EmergencyProfileResponse saveProfile(Long patientId, EmergencyProfileRequest request, String requestId) {
        validateId(patientId);
        validateFields(request);
        Long actor = authorization.currentActor();
        authorization.requirePatientAccess(actor, patientId, "EMERGENCY_PROFILE", null,
                RecordPermission.EMERGENCY_PROFILE_WRITE, requestId);

        EmergencyProfile profile = profiles.findByPatientId(patientId).orElse(null);
        if (profile == null) {
            if (request.getVersion() != null) {
                authorization.audit(actor, patientId, "EMERGENCY_PROFILE", null, "EMERGENCY_PROFILE_WRITE", "DENIED", "Version conflict", requestId);
                throw versionConflict();
            }
            profile = new EmergencyProfile();
            profile.setPatientId(patientId);
        } else if (request.getVersion() == null || !request.getVersion().equals(profile.getVersion())) {
            authorization.audit(actor, patientId, "EMERGENCY_PROFILE", profile.getEmergencyProfileId(),
                    "EMERGENCY_PROFILE_WRITE", "DENIED", "Version conflict", requestId);
            throw versionConflict();
        }

        profile.setBloodGroup(request.getBloodGroup());
        profile.setAllergies(request.getAllergies());
        profile.setMedicalConditions(request.getMedicalConditions());
        profile.setEssentialMedications(request.getEssentialMedications());
        profile.setEmergencyNotes(request.getEmergencyNotes());
        profile.setUpdatedAt(OffsetDateTime.now());

        // Hibernate compares and increments @Version on update; the database enforces one profile per patient.
        profile = profiles.saveAndFlush(profile);
        authorization.audit(actor, patientId, "EMERGENCY_PROFILE", profile.getEmergencyProfileId(),
                "EMERGENCY_PROFILE_WRITE", "ALLOWED", null, requestId);
        return toResponse(profile);
    }

    private void validateFields(EmergencyProfileRequest request) {
        if (request == null || (request.getVersion() != null && request.getVersion() < 0)) {
            throw invalid();
        }
        String bloodGroup = request.getBloodGroup();
        if (bloodGroup != null && (bloodGroup.isBlank() || bloodGroup.length() > 10)) {
            throw invalid();
        }
        validateText(bloodGroup);
        validateText(request.getAllergies());
        validateText(request.getMedicalConditions());
        validateText(request.getEssentialMedications());
        validateText(request.getEmergencyNotes());
    }

    private void validateText(String value) {
        if (value != null && (value.indexOf('\0') >= 0 || value.length() > 10000)) {
            throw invalid();
        }
    }

    private void validateId(Long patientId) {
        if (patientId == null || patientId <= 0) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "A positive patient ID is required.");
        }
    }

    private RecordException invalid() {
        return new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Invalid emergency profile fields.");
    }

    private RecordException versionConflict() {
        return new RecordException(HttpStatus.CONFLICT, "PROFILE_VERSION_CONFLICT",
                "The emergency profile version is missing or stale. Retrieve the current profile before updating.");
    }

    private EmergencyProfileResponse toResponse(EmergencyProfile profile) {
        return new EmergencyProfileResponse(profile.getEmergencyProfileId(), profile.getPatientId(), profile.getBloodGroup(),
                profile.getAllergies(), profile.getMedicalConditions(), profile.getEssentialMedications(),
                profile.getEmergencyNotes(), profile.getVersion(), profile.getUpdatedAt());
    }
}
