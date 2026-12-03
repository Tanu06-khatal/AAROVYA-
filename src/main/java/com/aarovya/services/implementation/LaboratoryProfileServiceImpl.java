package com.aarovya.services.implementation;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.LaboratoryProfileDao;
import com.aarovya.dao.UserDao;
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

    public LaboratoryProfileServiceImpl(LaboratoryProfileDao laboratoryProfileDao, UserDao userDao) {
        this.laboratoryProfileDao = laboratoryProfileDao;
        this.userDao = userDao;
    }
    
    private void applyRequest(LaboratoryProfile profile, LaboratoryProfile request) {
        profile.setLaboratoryName(request.getLaboratoryName());
        profile.setRegistrationNumber(request.getRegistrationNumber());
        profile.setLaboratoryAddress(request.getLaboratoryAddress());
        profile.setContactPerson(request.getContactPerson());
    }
    @Override
    public LaboratoryProfile createProfile(Long userId, LaboratoryProfile request) {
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

        LaboratoryProfile saved = laboratoryProfileDao.save(profile);

        return saved;
    }

    @Override
    public LaboratoryProfile getMyProfile(Long userId) {

        Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findByUser_UserId(userId);
        if (!optionalProfile.isPresent()) {
            throw new ResourceNotFoundException("Laboratory profile not found for user ID: " + userId);
        }

        LaboratoryProfile profile = optionalProfile.get();

        return profile;
    }

    @Override
    public LaboratoryProfile updateMyProfile(Long userId, LaboratoryProfile request) {

        Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findByUser_UserId(userId);

        if (!optionalProfile.isPresent()) {
            throw new ResourceNotFoundException("Laboratory profile not found for user ID: " + userId);
        }

        LaboratoryProfile profile = optionalProfile.get();
        Optional<LaboratoryProfile> existing = laboratoryProfileDao.findByRegistrationNumber( request.getRegistrationNumber());

        if (existing.isPresent()) {
            if (!existing.get().getLaboratoryProfileId().equals(profile.getLaboratoryProfileId())) {
                throw new DuplicateResourceException("Laboratory registration number already exists");
            }
        }

        applyRequest(profile, request);

        LaboratoryProfile updated = laboratoryProfileDao.save(profile);

        return updated;
    }

    @Override
    public LaboratoryProfile getProfileById(Long profileId) {

        Optional<LaboratoryProfile> optionalProfile = laboratoryProfileDao.findById(profileId);
        if (!optionalProfile.isPresent()) {
            throw new ResourceNotFoundException("Laboratory profile not found with ID: " + profileId);
        }

        LaboratoryProfile profile = optionalProfile.get();

        return profile;
    }

   
}