package com.aarovya.services.implementation;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.aarovya.dao.DoctorProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.entities.DoctorProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.DoctorProfileService;

@Service
public class DoctorProfileServiceImpl implements DoctorProfileService {

    private static final Logger logger =
            LoggerFactory.getLogger(DoctorProfileServiceImpl.class);

    private final DoctorProfileDao doctorProfileDao;
    private final UserDao userDao;

    public DoctorProfileServiceImpl(
            DoctorProfileDao doctorProfileDao,
            UserDao userDao) {

        this.doctorProfileDao = doctorProfileDao;
        this.userDao = userDao;
    }
    
    private void applyRequest(DoctorProfile profile, DoctorProfile request) {

        profile.setSpecialization(request.getSpecialization());
        profile.setQualification(request.getQualification());
        profile.setMedicalRegistrationNumber(request.getMedicalRegistrationNumber());
        profile.setYearsOfExperience(request.getYearsOfExperience());
        profile.setClinicAddress(request.getClinicAddress());
    }

    @Override
    public DoctorProfile createProfile(Long userId, DoctorProfile request) {

        logger.info("Creating doctor profile for user ID: {}", userId);

        if (doctorProfileDao.existsByUser_UserId(userId)) {
            throw new DuplicateResourceException(
                    "Doctor profile already exists for this user");
        }
        
        Optional<DoctorProfile> optionalProfile = doctorProfileDao.findByMedicalRegistrationNumber(request.getMedicalRegistrationNumber());
        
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

        logger.info("Doctor profile created. Profile ID: {}",
                savedProfile.getDoctorProfileId());

        return savedProfile;
    }


	@Override
	public DoctorProfile getMyProfile(Long userId) {
	
	    Optional<DoctorProfile> optionalProfile =
	            doctorProfileDao.findProfileWithUserByUserId(userId);
	
	    if (!optionalProfile.isPresent()) {
	        throw new ResourceNotFoundException(
	                "Doctor profile not found for user ID: " + userId);
	    }
	
	    DoctorProfile profile = optionalProfile.get();
	
	    return profile;
	}


    @Override
    public DoctorProfile updateMyProfile(Long userId, DoctorProfile request) {

    	Optional<DoctorProfile> optionalProfile = doctorProfileDao.findProfileWithUserByUserId(userId);
        
    	if(!optionalProfile.isPresent()) {
        	throw new ResourceNotFoundException("Doctor profile not found for user ID: " + userId);
        }
        
        DoctorProfile profile = optionalProfile.get();

        Optional<DoctorProfile> existingProfile =
                doctorProfileDao.findByMedicalRegistrationNumber(
                        request.getMedicalRegistrationNumber());

        if (existingProfile.isPresent()) {
            if (!existingProfile.get().getDoctorProfileId().equals(profile.getDoctorProfileId())) {
                throw new DuplicateResourceException("Medical registration number is already registered");
            }
        }

        applyRequest(profile, request);

        doctorProfileDao.save(profile);

        Optional<DoctorProfile> updatedProfile =
                doctorProfileDao.findProfileWithUserByUserId(userId);

        if (!updatedProfile.isPresent()) {
            throw new ResourceNotFoundException(
                    "Doctor profile not found for user ID: " + userId);
        }

        logger.info("Doctor profile updated for user ID: {}", userId);

        return updatedProfile.get();
    }

    @Override
    public DoctorProfile getProfileById(Long profileId) {
        logger.info("Fetching doctor profile ID: {}", profileId);

        Optional<DoctorProfile> optionalProfile = doctorProfileDao.findProfileWithUserByProfileId(profileId);

        if (!optionalProfile.isPresent()) {
            throw new ResourceNotFoundException("Doctor profile not found with ID: " + profileId);
        }

        DoctorProfile profile = optionalProfile.get();
        return profile;
    }
    
}