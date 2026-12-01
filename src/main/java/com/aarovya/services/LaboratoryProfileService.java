package com.aarovya.services;

import com.aarovya.entities.LaboratoryProfile;

public interface LaboratoryProfileService {

    LaboratoryProfile createProfile( Long userId, LaboratoryProfile request);

    LaboratoryProfile  getMyProfile(Long userId);

    LaboratoryProfile  updateMyProfile(Long userId, LaboratoryProfile request);

    LaboratoryProfile getProfileById(Long profileId);
}