
package com.aarovya.services.implementation;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.DoctorProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.DoctorProfileRequest;
import com.aarovya.dto.DoctorProfileResponse;
import com.aarovya.entities.DoctorProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.DoctorProfileService;

@Service
@Transactional
public class DoctorProfileServiceImpl implements DoctorProfileService {

	private static final Logger logger = LoggerFactory.getLogger(DoctorProfileServiceImpl.class);

	private final DoctorProfileDao doctorProfileDao;
	private final UserDao userDao;

	public DoctorProfileServiceImpl(DoctorProfileDao doctorProfileDao, UserDao userDao) {
		this.doctorProfileDao = doctorProfileDao;
		this.userDao = userDao;
	}

	// Apply request DTO data to entity
	private void applyRequest(DoctorProfile profile, DoctorProfileRequest request) {
		profile.setSpecialization(request.getSpecialization());
		profile.setQualification(request.getQualification());
		profile.setMedicalRegistrationNumber(request.getMedicalRegistrationNumber());
		profile.setYearsOfExperience(request.getYearsOfExperience());
        profile.setConsultationFee(request.getConsultationFee());
	}

	// Create doctor profile
	@Override
	public DoctorProfileResponse createProfile(Long userId, DoctorProfileRequest request) {
		logger.info("Creating doctor profile for user ID: {}", userId);

		if (doctorProfileDao.existsByUser_UserId(userId)) {
			throw new DuplicateResourceException("Doctor profile already exists for this user");
		}

		Optional<DoctorProfile> optionalProfile = doctorProfileDao
				.findByMedicalRegistrationNumber(request.getMedicalRegistrationNumber());

		if (optionalProfile.isPresent()) {
			throw new DuplicateResourceException("Medical registration number is already registered");
		}

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {
			throw new ResourceNotFoundException("User not found with ID: " + userId);
		}

		User user = optionalUser.get();

		DoctorProfile profile = new DoctorProfile();
		profile.setUser(user);

		applyRequest(profile, request);

		DoctorProfile savedProfile = doctorProfileDao.save(profile);

		logger.info("Doctor profile created. Profile ID: {}", savedProfile.getDoctorProfileId());

		return new DoctorProfileResponse(savedProfile);
	}

	// Get logged-in doctor's profile
	@Override
	public DoctorProfileResponse getMyProfile(Long userId) {

		Optional<DoctorProfile> optionalProfile = doctorProfileDao.findProfileWithUserByUserId(userId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Doctor profile not found for user ID: " + userId);
		}

		DoctorProfile profile = optionalProfile.get();

		return new DoctorProfileResponse(profile);
	}

	// Update logged-in doctor's profile
	@Override
	public DoctorProfileResponse updateMyProfile(Long userId, DoctorProfileRequest request) {

		Optional<DoctorProfile> optionalProfile = doctorProfileDao.findProfileWithUserByUserId(userId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Doctor profile not found for user ID: " + userId);
		}

		DoctorProfile profile = optionalProfile.get();

		Optional<DoctorProfile> existingProfile = doctorProfileDao
				.findByMedicalRegistrationNumber(request.getMedicalRegistrationNumber());

		if (existingProfile.isPresent()) {
			if (!existingProfile.get().getDoctorProfileId().equals(profile.getDoctorProfileId())) {

				throw new DuplicateResourceException("Medical registration number is already registered");
			}
		}

		applyRequest(profile, request);

		doctorProfileDao.save(profile);

		Optional<DoctorProfile> updatedProfile = doctorProfileDao.findProfileWithUserByUserId(userId);

		if (!updatedProfile.isPresent()) {
			throw new ResourceNotFoundException("Doctor profile not found for user ID: " + userId);
		}

		logger.info("Doctor profile updated for user ID: {}", userId);

		return new DoctorProfileResponse(updatedProfile.get());
	}

	// Get doctor profile by ID (Admin)
	@Override
	public DoctorProfileResponse getProfileById(Long profileId) {
		logger.info("Fetching doctor profile ID: {}", profileId);

		Optional<DoctorProfile> optionalProfile = doctorProfileDao.findProfileWithUserByProfileId(profileId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Doctor profile not found with ID: " + profileId);
		}

		DoctorProfile profile = optionalProfile.get();

		return new DoctorProfileResponse(profile);
	}
}
