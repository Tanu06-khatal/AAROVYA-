
package com.aarovya.services.implementation;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.PatientProfileRequest;
import com.aarovya.dto.PatientProfileResponse;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.PatientProfileService;

@Service
@Transactional
public class PatientProfileServiceImpl implements PatientProfileService {

	private static final Logger logger = LoggerFactory.getLogger(PatientProfileServiceImpl.class);

	private final PatientProfileDao patientProfileDao;
	private final UserDao userDao;

	public PatientProfileServiceImpl(PatientProfileDao patientProfileDao, UserDao userDao) {
		this.patientProfileDao = patientProfileDao;
		this.userDao = userDao;
	}


	private void applyRequest(PatientProfile profile, PatientProfileRequest request) {
		profile.setDateOfBirth(request.getDateOfBirth());
		profile.setGender(request.getGender());
		profile.setBloodGroup(request.getBloodGroup());
		profile.setAddress(request.getAddress());
		profile.setEmergencyContact(request.getEmergencyContact());
	}

	
	@Override
	public PatientProfileResponse createProfile(Long userId, PatientProfileRequest request) {
		logger.info("Creating patient profile for user ID: {}", userId);

		if (patientProfileDao.existsByUser_UserId(userId)) {
			throw new DuplicateResourceException("Patient profile already exists for this user");
		}

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {
			throw new ResourceNotFoundException("User not found with ID: " + userId);
		}

		User user = optionalUser.get();

		PatientProfile profile = new PatientProfile();

		profile.setUser(user);
		applyRequest(profile, request);

		PatientProfile savedProfile = patientProfileDao.save(profile);

		logger.info("Patient profile created. Profile ID: {}", savedProfile.getPatientProfileId());

		return new PatientProfileResponse(savedProfile);
	}

	
	@Override
	public PatientProfileResponse getMyProfile(Long userId) {

		logger.info("Fetching patient profile for user ID: {}", userId);

		Optional<PatientProfile> optionalProfile = patientProfileDao.findByUser_UserId(userId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Patient profile not found for user ID: " + userId);
		}

		PatientProfile profile = optionalProfile.get();

		return new PatientProfileResponse(profile);
	}

	
	@Override
	public PatientProfileResponse updateMyProfile(Long userId, PatientProfileRequest request) {

		logger.info("Updating patient profile for user ID: {}", userId);

		Optional<PatientProfile> optionalProfile = patientProfileDao.findByUser_UserId(userId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Patient profile not found for user ID: " + userId);
		}

		PatientProfile profile = optionalProfile.get();

		applyRequest(profile, request);

		PatientProfile updatedProfile = patientProfileDao.save(profile);

		logger.info("Patient profile updated successfully. User ID: {}", userId);

		return new PatientProfileResponse(updatedProfile);
	}

	
	@Override
	public PatientProfileResponse getProfileById(Long profileId) {

		logger.info("Fetching patient profile ID: {}", profileId);

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(profileId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Patient profile not found with ID: " + profileId);
		}

		PatientProfile profile = optionalProfile.get();

		return new PatientProfileResponse(profile);
	}
}
