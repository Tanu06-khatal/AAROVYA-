package com.aarovya.services.implementation;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.DelegationDao;
import com.aarovya.dao.PatientRelationshipDao;
import com.aarovya.dao.UserDao;
import com.aarovya.entities.Delegation;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.services.AuthorizationService;

@Service
@Transactional(readOnly = true)
public class AuthorizationServiceImpl implements AuthorizationService {

	private static final Set<String> ALLOWED_PERMISSIONS = Set.of("VIEW_PROFILE", "VIEW_HISTORY", "ADD_HISTORY",
			"VIEW_EMERGENCY_CONTACTS", "MANAGE_EMERGENCY_CONTACTS");

	private final PatientRelationshipDao patientRelationshipDao;
	private final DelegationDao delegationDao;
	private final UserDao userDao;

	public AuthorizationServiceImpl(PatientRelationshipDao patientRelationshipDao, DelegationDao delegationDao,
			UserDao userDao) {

		this.patientRelationshipDao = patientRelationshipDao;
		this.delegationDao = delegationDao;
		this.userDao = userDao;
	}

	private boolean isActiveUser(Long userId) {

		if (userId == null) {

			return false;
		}

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {

			return false;
		}

		User user = optionalUser.get();

		return "ACTIVE".equals(user.getStatus());
	}

	@Override
	public boolean isOwner(PatientProfile profile, Long userId) {

		return profile != null && userId != null && profile.getUser() != null
				&& userId.equals(profile.getUser().getUserId()) && isActiveUser(userId);
	}

	@Override
	public boolean isVerifiedGuardian(PatientProfile profile, Long userId) {

		if (profile == null || !isActiveUser(userId)) {

			return false;
		}

		return patientRelationshipDao
				.existsByPatientProfile_PatientProfileIdAndGuardian_UserIdAndStatusAndVerifiedByIsNotNullAndVerifiedAtIsNotNull(
						profile.getPatientProfileId(), userId, "VERIFIED");
	}

	@Override
	public boolean hasDelegatedPermission(PatientProfile profile, Long userId, String permission) {

		if (profile == null || !isActiveUser(userId) || permission == null || !ALLOWED_PERMISSIONS.contains(permission)
				|| !"ACTIVE".equals(profile.getStatus())) {

			return false;
		}

		OffsetDateTime now = OffsetDateTime.now();

		List<Delegation> delegations = delegationDao
				.findByPatientProfile_PatientProfileIdAndDelegate_UserIdAndStatusAndRevokedAtIsNullAndValidFromLessThanEqualAndExpiresAtGreaterThan(
						profile.getPatientProfileId(), userId, "ACTIVE", now, now);

		for (Delegation delegation : delegations) {

			if (delegation.getCreatedBy() == null) {

				continue;
			}

			Long createdById = delegation.getCreatedBy().getUserId();

			if (!isOwner(profile, createdById) && !isVerifiedGuardian(profile, createdById)) {

				continue;
			}

			if (delegation.getPermissions() != null && delegation.getPermissions().contains(permission)) {

				return true;
			}
		}

		return false;
	}

	@Override
	public void validateAccess(PatientProfile profile, Long userId, String permission) {

		if (!isActiveUser(userId)) {

			throw new AccessDeniedException("User account is not active");
		}

		if (profile == null || !"ACTIVE".equals(profile.getStatus())) {

			throw new AccessDeniedException("Patient profile is not available");
		}

		if (permission == null || !ALLOWED_PERMISSIONS.contains(permission)) {

			throw new AccessDeniedException("Invalid access permission");
		}

		if (isOwner(profile, userId)) {

			return;
		}

		if (isVerifiedGuardian(profile, userId)) {

			return;
		}

		if (hasDelegatedPermission(profile, userId, permission)) {

			return;
		}

		throw new AccessDeniedException("You are not authorized to access this resource");
	}

	@Override
	public void validateOwnerOrGuardian(PatientProfile profile, Long userId) {

		if (!isActiveUser(userId)) {

			throw new AccessDeniedException("User account is not active");
		}

		if (profile == null || !"ACTIVE".equals(profile.getStatus())) {

			throw new AccessDeniedException("Patient profile is not available");
		}

		if (!isOwner(profile, userId) && !isVerifiedGuardian(profile, userId)) {

			throw new AccessDeniedException(
					"Only the patient owner or verified guardian " + "can perform this operation");
		}
	}
}