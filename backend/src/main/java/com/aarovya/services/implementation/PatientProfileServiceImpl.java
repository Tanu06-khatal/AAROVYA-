package com.aarovya.services.implementation;

import java.util.Optional;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.PatientProfileRequest;
import com.aarovya.dto.PatientProfileResponse;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ProfileVersionConflictException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthorizationService;
import com.aarovya.services.PatientProfileService;

@Service
@Transactional
public class PatientProfileServiceImpl implements PatientProfileService {

	private final PatientProfileDao patientProfileDao;
	private final UserDao userDao;
	private final AuthorizationService authorizationService;
	private final AuditLogService auditLogService;

	public PatientProfileServiceImpl(PatientProfileDao patientProfileDao, UserDao userDao,
			AuthorizationService authorizationService, AuditLogService auditLogService) {

		this.patientProfileDao = patientProfileDao;
		this.userDao = userDao;
		this.authorizationService = authorizationService;
		this.auditLogService = auditLogService;
	}

	private void applyRequest(PatientProfile profile, PatientProfileRequest request) {

		profile.setDateOfBirth(request.getDateOfBirth());
		profile.setGender(request.getGender());
		profile.setBloodGroup(request.getBloodGroup());
		profile.setAddress(request.getAddress());
		profile.setPreferredLanguage(request.getPreferredLanguage());
	}

	private void validateVersion(PatientProfile profile, PatientProfileRequest request) {

		if (request.getVersion() == null) {

			throw new IllegalArgumentException("Profile version is required");
		}

		if (!request.getVersion().equals(profile.getVersion())) {

			throw new ProfileVersionConflictException("Profile has been modified. Fetch the latest profile");
		}
	}

	private void validateViewAccess(PatientProfile profile, Long userId) {

		try {

			authorizationService.validateAccess(profile, userId, "VIEW_PROFILE");

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, profile.getPatientProfileId(), "PATIENT_PROFILE",
					profile.getPatientProfileId(), "VIEW", "ACCESS_DENIED");

			throw exception;
		}
	}

	private void validateUpdateAccess(PatientProfile profile, Long userId) {

		try {

			authorizationService.validateOwnerOrGuardian(profile, userId);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, profile.getPatientProfileId(), "PATIENT_PROFILE",
					profile.getPatientProfileId(), "UPDATE", "ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public PatientProfileResponse createProfile(Long userId, PatientProfileRequest request) {

		if (patientProfileDao.existsByUser_UserId(userId)) {

			throw new DuplicateResourceException("Patient profile already exists");
		}

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		User user = optionalUser.get();

		if (!"ACTIVE".equals(user.getStatus())) {

			auditLogService.logDenied(userId, null, "PATIENT_PROFILE", null, "CREATE", "ACCOUNT_NOT_ACTIVE");

			throw new AccessDeniedException("User account is not active");
		}

		PatientProfile profile = new PatientProfile();

		profile.setUser(user);
		profile.setFullName(user.getFullName());
		profile.setStatus("ACTIVE");

		applyRequest(profile, request);

		PatientProfile savedProfile = patientProfileDao.saveAndFlush(profile);

		auditLogService.logSuccess(userId, savedProfile.getPatientProfileId(), "PATIENT_PROFILE",
				savedProfile.getPatientProfileId(), "CREATE", null);

		return new PatientProfileResponse(savedProfile);
	}

	@Override
	public PatientProfileResponse getMyProfile(Long userId) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findByUser_UserId(userId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		PatientProfile profile = optionalProfile.get();

		validateViewAccess(profile, userId);

		auditLogService.logSuccess(userId, profile.getPatientProfileId(), "PATIENT_PROFILE",
				profile.getPatientProfileId(), "VIEW", null);

		return new PatientProfileResponse(profile);
	}

	@Override
	public PatientProfileResponse updateMyProfile(Long userId, PatientProfileRequest request) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findByUser_UserId(userId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		PatientProfile profile = optionalProfile.get();

		validateUpdateAccess(profile, userId);

		validateVersion(profile, request);

		applyRequest(profile, request);

		PatientProfile updatedProfile = patientProfileDao.saveAndFlush(profile);

		auditLogService.logSuccess(userId, updatedProfile.getPatientProfileId(), "PATIENT_PROFILE",
				updatedProfile.getPatientProfileId(), "UPDATE", null);

		return new PatientProfileResponse(updatedProfile);
	}

	@Override
	public PatientProfileResponse getProfileById(Long profileId, Long userId) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(profileId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		PatientProfile profile = optionalProfile.get();

		validateViewAccess(profile, userId);

		auditLogService.logSuccess(userId, profile.getPatientProfileId(), "PATIENT_PROFILE",
				profile.getPatientProfileId(), "VIEW", null);

		return new PatientProfileResponse(profile);
	}

	@Override
	public PatientProfileResponse updateProfileById(Long profileId, Long userId, PatientProfileRequest request) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(profileId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		PatientProfile profile = optionalProfile.get();

		validateUpdateAccess(profile, userId);

		validateVersion(profile, request);

		applyRequest(profile, request);

		PatientProfile updatedProfile = patientProfileDao.saveAndFlush(profile);

		auditLogService.logSuccess(userId, updatedProfile.getPatientProfileId(), "PATIENT_PROFILE",
				updatedProfile.getPatientProfileId(), "UPDATE", null);

		return new PatientProfileResponse(updatedProfile);
	}
}