package com.aarovya.services;

import com.aarovya.entities.PatientProfile;

public interface AuthorizationService {

	boolean isOwner(PatientProfile profile, Long userId);

	boolean isVerifiedGuardian(PatientProfile profile, Long userId);

	boolean hasDelegatedPermission(PatientProfile profile, Long userId, String permission);

	void validateAccess(PatientProfile profile, Long userId, String permission);

	void validateOwnerOrGuardian(PatientProfile profile, Long userId);
}