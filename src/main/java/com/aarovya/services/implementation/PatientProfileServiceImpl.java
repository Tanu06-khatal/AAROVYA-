package com.aarovya.services.implementation;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.PatientProfileService;

@Service
public class PatientProfileServiceImpl implements PatientProfileService {

    private static final Logger logger =
            LoggerFactory.getLogger(PatientProfileServiceImpl.class);

    private final PatientProfileDao patientProfileDao;
    private final UserDao userDao;

    public PatientProfileServiceImpl(PatientProfileDao patientProfileDao,UserDao userDao) {
        this.patientProfileDao = patientProfileDao;
        this.userDao = userDao;
    }
    
    private void applyRequest(PatientProfile profile,PatientProfile request) {
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setGender(request.getGender());
        profile.setBloodGroup(request.getBloodGroup());
        profile.setAddress(request.getAddress());
        profile.setEmergencyContact(request.getEmergencyContact());
    }

    @Override
    public PatientProfile createProfile(Long userId,PatientProfile request) {

        logger.info("Creating patient profile for user ID: {}", userId);

        if (patientProfileDao.existsByUser_UserId(userId)) {
            throw new DuplicateResourceException("Patient profile already exists for this user");
        }
        
        Optional<User> OptionalUser = userDao.findById(userId);
        if(!OptionalUser.isPresent()) {
        	throw new ResourceNotFoundException("User not found with ID : "+ userId);
        }
        
        User user = OptionalUser.get();
        PatientProfile profile = new PatientProfile();

        profile.setUser(user);
        applyRequest(profile, request);

        PatientProfile savedProfile = patientProfileDao.save(profile);

        logger.info("Patient profile created. Profile ID: {}", savedProfile.getPatientProfileId());

        return savedProfile;
    }

    @Override
    public PatientProfile getMyProfile(Long userId) {

        logger.info("Fetching patient profile for user ID: {}", userId);

        Optional<PatientProfile> OptionalProfile = patientProfileDao.findByUser_UserId(userId);
        if(!OptionalProfile.isPresent()) {
        	throw new ResourceNotFoundException("Patient profile not found for user ID: " + userId);
        }
        PatientProfile profile = OptionalProfile.get();

        return profile;
    }

    @Override
    public PatientProfile updateMyProfile(Long userId,PatientProfile request) {

        logger.info("Updating patient profile for user ID: {}", userId);

        Optional<PatientProfile> OptionalProfile = patientProfileDao.findByUser_UserId(userId);
        if(!OptionalProfile.isPresent()) {
        	throw new ResourceNotFoundException("Patient profile not found for user ID: " + userId);
        }
        PatientProfile profile = OptionalProfile.get();
        
        applyRequest(profile, request);
        
        PatientProfile updatedProfile = patientProfileDao.save(profile);

        logger.info("Patient profile updated successfully. User ID: {}",
                userId);

        return updatedProfile;
    }

    @Override
    public PatientProfile getProfileById(Long profileId) {

        logger.info("Fetching patient profile ID: {}", profileId);

        Optional<PatientProfile> OptionalProfile = patientProfileDao.findById(profileId);
        
        if(!OptionalProfile.isPresent()) {
        	throw new ResourceNotFoundException("Patient profile not found with ID: " + profileId);
        }
        
        PatientProfile profile = OptionalProfile.get();

        return profile;
    }

    
}