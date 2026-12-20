
package com.aarovya.services.implementation;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.DoctorProfileDao;
import com.aarovya.dao.LaboratoryProfileDao;
import com.aarovya.dto.DoctorProfileResponse;
import com.aarovya.dto.LaboratoryProfileResponse;
import com.aarovya.entities.DoctorProfile;
import com.aarovya.entities.LaboratoryProfile;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AdminService;

@Service
@Transactional
public class AdminServiceImpl implements AdminService {

	private final LaboratoryProfileDao laboratoryProfileDao;
	private final DoctorProfileDao doctorProfileDao;

	public AdminServiceImpl(LaboratoryProfileDao laboratoryProfileDao, DoctorProfileDao doctorProfileDao) {

		this.laboratoryProfileDao = laboratoryProfileDao;
		this.doctorProfileDao = doctorProfileDao;
	}

	// Verify laboratory
	@Override
	public LaboratoryProfileResponse verifyLaboratory(Long profileId) {

		Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findById(profileId);

		LaboratoryProfile profile;

		if (optionalProfile.isPresent()) {
			profile = optionalProfile.get();
		} else {
			throw new ResourceNotFoundException("Laboratory profile not found with ID: " + profileId);
		}

		if (profile.isVerified()) {
			throw new IllegalArgumentException("Laboratory profile is already verified");
		}

		profile.setVerificationStatus("APPROVED");

		LaboratoryProfile updatedProfile = laboratoryProfileDao.save(profile);

		LaboratoryProfileResponse response = new LaboratoryProfileResponse();

		response.setLaboratoryProfileId(updatedProfile.getLaboratoryProfileId());
		response.setUserId(updatedProfile.getUser().getUserId());
		response.setLaboratoryName(updatedProfile.getLaboratoryName());
		response.setRegistrationNumber(updatedProfile.getRegistrationNumber());
		response.setLaboratoryAddress(updatedProfile.getLaboratoryAddress());
		response.setContactNumber(updatedProfile.getContactNumber());
		response.setVerified(updatedProfile.isVerified());
        response.setVerificationStatus(updatedProfile.getVerificationStatus());
        response.setCreatedAt(updatedProfile.getCreatedAt());

		return response;
	}

	// Verify doctor
	@Override
	public DoctorProfileResponse verifyDoctor(Long profileId) {
		Optional<DoctorProfile> optionalProfile = doctorProfileDao.findById(profileId);

		DoctorProfile profile;

		if (optionalProfile.isPresent()) {
			profile = optionalProfile.get();
		} else {
			throw new ResourceNotFoundException("Doctor profile not found with ID: " + profileId);
		}

		if (profile.isVerified()) {
			throw new IllegalArgumentException("Doctor profile is already verified");
		}

		profile.setVerificationStatus("APPROVED");

		DoctorProfile updatedProfile = doctorProfileDao.save(profile);
		DoctorProfileResponse response = new DoctorProfileResponse(updatedProfile);

		return response;
	}
}
