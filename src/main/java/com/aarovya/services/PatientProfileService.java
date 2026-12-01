package com.aarovya.services;

import com.aarovya.entities.PatientProfile;

public interface PatientProfileService {

	PatientProfile createProfile(Long userId,PatientProfile request);

	PatientProfile getMyProfile(Long userId);

	PatientProfile updateMyProfile( Long userId,PatientProfile request);

	PatientProfile getProfileById(Long profileId);
}