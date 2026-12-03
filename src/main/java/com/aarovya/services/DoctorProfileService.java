package com.aarovya.services;

import com.aarovya.entities.DoctorProfile;

public interface DoctorProfileService {

	DoctorProfile createProfile(Long userId, DoctorProfile request);

	DoctorProfile getMyProfile(Long userId);

	DoctorProfile updateMyProfile(Long userId, DoctorProfile request);

    DoctorProfile getProfileById(Long profileId);
}