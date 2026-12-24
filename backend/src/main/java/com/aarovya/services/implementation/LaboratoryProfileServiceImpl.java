
package com.aarovya.services.implementation;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.LaboratoryProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.LaboratoryProfileRequest;
import com.aarovya.dto.LaboratoryProfileResponse;
import com.aarovya.entities.LaboratoryProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.LaboratoryProfileService;

@Service
@Transactional
public class LaboratoryProfileServiceImpl implements LaboratoryProfileService {

	private final LaboratoryProfileDao laboratoryProfileDao;
	private final UserDao userDao;
    private final com.aarovya.lab.repository.LaboratoryRepository laboratories;
    private final com.aarovya.lab.repository.LabStaffRepository labStaff;

	public LaboratoryProfileServiceImpl(LaboratoryProfileDao laboratoryProfileDao, UserDao userDao,
            com.aarovya.lab.repository.LaboratoryRepository laboratories,
            com.aarovya.lab.repository.LabStaffRepository labStaff) {

		this.laboratoryProfileDao = laboratoryProfileDao;
		this.userDao = userDao;
        this.laboratories = laboratories;
        this.labStaff = labStaff;
	}

	// Apply request DTO data to entity
	private void applyRequest(LaboratoryProfile profile, LaboratoryProfileRequest request) {

		profile.setLaboratoryName(request.getLaboratoryName());
		profile.setRegistrationNumber(request.getRegistrationNumber());
		profile.setLaboratoryAddress(request.getLaboratoryAddress());
		profile.setContactNumber(request.getContactNumber());
	}

	// Convert entity to response DTO
	private LaboratoryProfileResponse convertToResponse(LaboratoryProfile profile) {

		LaboratoryProfileResponse response = new LaboratoryProfileResponse();

		response.setLaboratoryProfileId(profile.getLaboratoryProfileId());
		response.setUserId(profile.getUser().getUserId());
		response.setLaboratoryName(profile.getLaboratoryName());
		response.setRegistrationNumber(profile.getRegistrationNumber());
		response.setLaboratoryAddress(profile.getLaboratoryAddress());
		response.setContactNumber(profile.getContactNumber());
        response.setVerificationStatus(profile.getVerificationStatus());
        response.setCreatedAt(profile.getCreatedAt());
		response.setVerified(profile.isVerified());

		return response;
	}

	// Create laboratory profile
	@Override
	public LaboratoryProfileResponse createProfile(Long userId, LaboratoryProfileRequest request) {

		if (laboratoryProfileDao.existsByUser_UserId(userId)) {
			throw new DuplicateResourceException("Laboratory profile already exists for this user");
		}

		Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findByRegistrationNumber(request.getRegistrationNumber());

		if (optionalProfile.isPresent()) {
			throw new DuplicateResourceException("Laboratory registration number already exists");
		}

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {
			throw new ResourceNotFoundException("User not found with ID: " + userId);
		}

		User user = optionalUser.get();

		LaboratoryProfile profile = new LaboratoryProfile();

		applyRequest(profile, request);

		profile.setUser(user);
		profile.setVerified(false);

		LaboratoryProfile saved = laboratoryProfileDao.saveAndFlush(profile);
        var laboratory = laboratories.findById(saved.getLaboratoryProfileId()).orElseThrow();
        labStaff.saveAndFlush(new com.aarovya.lab.entity.LabStaff(laboratory, userId,
                com.aarovya.lab.enums.LabStaffRole.MANAGER));

		return convertToResponse(saved);
	}

	// Get logged-in laboratory profile
	@Override
	public LaboratoryProfileResponse getMyProfile(Long userId) {

		Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findByUser_UserId(userId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Laboratory profile not found for user ID: " + userId);
		}

		LaboratoryProfile profile = optionalProfile.get();

		return convertToResponse(profile);
	}

	// Update logged-in laboratory profile
	@Override
	public LaboratoryProfileResponse updateMyProfile(Long userId, LaboratoryProfileRequest request) {

		Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findByUser_UserId(userId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Laboratory profile not found for user ID: " + userId);
		}

		LaboratoryProfile profile = optionalProfile.get();

		Optional<LaboratoryProfile> existing = laboratoryProfileDao.findByRegistrationNumber(request.getRegistrationNumber());

		if (existing.isPresent()) {
			if (!existing.get().getLaboratoryProfileId().equals(profile.getLaboratoryProfileId())) {
				throw new DuplicateResourceException("Laboratory registration number already exists");
			}
		}

		applyRequest(profile, request);

		LaboratoryProfile updated = laboratoryProfileDao.save(profile);

		return convertToResponse(updated);
	}

	
	@Override
	public LaboratoryProfileResponse getProfileById(Long profileId) {
		Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findById(profileId);

		if (!optionalProfile.isPresent()) {
			throw new ResourceNotFoundException("Laboratory profile not found with ID: " + profileId);
		}

		LaboratoryProfile profile = optionalProfile.get();
		return convertToResponse(profile);
	}
}
