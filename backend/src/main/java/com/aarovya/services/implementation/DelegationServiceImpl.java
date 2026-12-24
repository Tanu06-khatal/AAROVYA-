package com.aarovya.services.implementation;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.DelegationDao;
import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.DelegationRequest;
import com.aarovya.dto.DelegationResponse;
import com.aarovya.dto.RevokeDelegationRequest;
import com.aarovya.entities.Delegation;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthorizationService;
import com.aarovya.services.DelegationService;

@Service
@Transactional
public class DelegationServiceImpl implements DelegationService {

	private static final Logger logger = LoggerFactory.getLogger(DelegationServiceImpl.class);

	private static final Set<String> ALLOWED_PERMISSIONS = Set.of("VIEW_PROFILE", "VIEW_HISTORY", "ADD_HISTORY",
			"VIEW_EMERGENCY_CONTACTS", "MANAGE_EMERGENCY_CONTACTS");

	private final DelegationDao delegationDao;
	private final PatientProfileDao patientProfileDao;
	private final UserDao userDao;
	private final AuthorizationService authorizationService;
	private final AuditLogService auditLogService;

	public DelegationServiceImpl(DelegationDao delegationDao, PatientProfileDao patientProfileDao, UserDao userDao,
			AuthorizationService authorizationService, AuditLogService auditLogService) {

		this.delegationDao = delegationDao;
		this.patientProfileDao = patientProfileDao;
		this.userDao = userDao;
		this.authorizationService = authorizationService;
		this.auditLogService = auditLogService;
	}

	private PatientProfile findPatientProfile(Long patientProfileId) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(patientProfileId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		return optionalProfile.get();
	}

	private User findUser(Long userId) {

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	private Delegation findDelegation(Long delegationId) {

		Optional<Delegation> optionalDelegation = delegationDao.findById(delegationId);

		if (!optionalDelegation.isPresent()) {

			throw new ResourceNotFoundException("Delegation not found");
		}

		return optionalDelegation.get();
	}

	private void validateManagementAccess(PatientProfile profile, Long userId, Long resourceId, String action) {

		try {

			authorizationService.validateOwnerOrGuardian(profile, userId);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, profile.getPatientProfileId(), "DELEGATION", resourceId, action,
					"ACCESS_DENIED");

			throw exception;
		}
	}

	private Set<String> validatePermissions(Set<String> permissions) {

		if (permissions == null || permissions.isEmpty()) {

			throw new IllegalArgumentException("At least one permission is required");
		}

		Set<String> validPermissions = new HashSet<>();

		for (String permission : permissions) {

			if (permission == null || permission.isBlank()) {

				throw new IllegalArgumentException("Permission cannot be empty");
			}

			String normalizedPermission = permission.trim().toUpperCase(Locale.ROOT);

			if (!ALLOWED_PERMISSIONS.contains(normalizedPermission)) {

				throw new IllegalArgumentException("Invalid delegation permission");
			}

			validPermissions.add(normalizedPermission);
		}

		return validPermissions;
	}

	private void validateDates(DelegationRequest request) {

		OffsetDateTime now = OffsetDateTime.now();

		if (request.getValidFrom() == null || request.getExpiresAt() == null) {

			throw new IllegalArgumentException("Delegation validity dates are required");
		}

		if (!request.getExpiresAt().isAfter(now)) {

			throw new IllegalArgumentException("Expiration date must be in the future");
		}

		if (!request.getExpiresAt().isAfter(request.getValidFrom())) {

			throw new IllegalArgumentException("Expiration date must be after the valid from date");
		}
	}

	@Override
	public DelegationResponse createDelegation(Long patientProfileId, Long userId, DelegationRequest request) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		validateManagementAccess(profile, userId, null, "CREATE");

		if (userId.equals(request.getDelegateId())) {

			throw new IllegalArgumentException("You cannot delegate access to yourself");
		}

		if (profile.getUser() != null && profile.getUser().getUserId().equals(request.getDelegateId())) {

			throw new IllegalArgumentException("Patient already has access to their profile");
		}

		User createdBy = findUser(userId);

		if (!"ACTIVE".equals(createdBy.getStatus())) {

			auditLogService.logDenied(userId, patientProfileId, "DELEGATION", null, "CREATE", "ACCOUNT_NOT_ACTIVE");

			throw new AccessDeniedException("Your account is not active");
		}

		User delegate = findUser(request.getDelegateId());

		if (!"ACTIVE".equals(delegate.getStatus())) {

			throw new IllegalArgumentException("Delegate account is not active");
		}

		validateDates(request);

		Set<String> permissions = validatePermissions(request.getPermissions());

		Delegation delegation = new Delegation();

		delegation.setPatientProfile(profile);
		delegation.setDelegate(delegate);
		delegation.setPermissions(permissions);
		delegation.setValidFrom(request.getValidFrom());
		delegation.setExpiresAt(request.getExpiresAt());
		delegation.setCreatedBy(createdBy);
		delegation.setStatus("ACTIVE");

		Delegation savedDelegation = delegationDao.saveAndFlush(delegation);

		auditLogService.logSuccess(userId, patientProfileId, "DELEGATION", savedDelegation.getDelegationId(), "CREATE",
				null);

		logger.info("Delegation created. Delegation ID: {}", savedDelegation.getDelegationId());

		return new DelegationResponse(savedDelegation);
	}

	@Override
	public List<DelegationResponse> getPatientDelegations(Long patientProfileId, Long userId) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		validateManagementAccess(profile, userId, null, "VIEW");

		List<Delegation> delegations = delegationDao.findByPatientProfile_PatientProfileId(patientProfileId);

		List<DelegationResponse> responses = new ArrayList<>();

		for (Delegation delegation : delegations) {

			responses.add(new DelegationResponse(delegation));
		}

		auditLogService.logSuccess(userId, patientProfileId, "DELEGATION", null, "VIEW", null);

		return responses;
	}

	@Override
	public List<DelegationResponse> getMyDelegations(Long userId) {

		User user = findUser(userId);

		if (!"ACTIVE".equals(user.getStatus())) {

			auditLogService.logDenied(userId, null, "DELEGATION", null, "VIEW", "ACCOUNT_NOT_ACTIVE");

			throw new AccessDeniedException("Your account is not active");
		}

		List<Delegation> delegations = delegationDao.findByDelegate_UserId(userId);

		List<DelegationResponse> responses = new ArrayList<>();

		for (Delegation delegation : delegations) {

			responses.add(new DelegationResponse(delegation));

			auditLogService.logSuccess(userId, delegation.getPatientProfile().getPatientProfileId(), "DELEGATION",
					delegation.getDelegationId(), "VIEW", null);
		}

		return responses;
	}

	@Override
	public DelegationResponse revokeDelegation(Long delegationId, Long userId, RevokeDelegationRequest request) {

		Delegation delegation = findDelegation(delegationId);

		PatientProfile profile = delegation.getPatientProfile();

		User actor = findUser(userId);

		if (!"ACTIVE".equals(actor.getStatus()) || (!authorizationService.isOwner(profile, userId)
				&& !authorizationService.isVerifiedGuardian(profile, userId))) {

			auditLogService.logDenied(userId, profile.getPatientProfileId(), "DELEGATION", delegationId, "REVOKE",
					"ACCESS_DENIED");

			throw new AccessDeniedException("You are not authorized to revoke this delegation");
		}

		if ("REVOKED".equals(delegation.getStatus())) {

			auditLogService.logSuccess(userId, profile.getPatientProfileId(), "DELEGATION", delegationId, "REVOKE",
					"ALREADY_REVOKED");

			return new DelegationResponse(delegation);
		}

		delegation.setStatus("REVOKED");
		delegation.setRevokedAt(OffsetDateTime.now());

		Delegation revokedDelegation = delegationDao.saveAndFlush(delegation);

		String reason = "REVOKED_BY_AUTHORIZED_USER";

		if (request != null && request.getReason() != null && !request.getReason().isBlank()) {

			reason = "USER_REASON_PROVIDED";
		}

		auditLogService.logSuccess(userId, profile.getPatientProfileId(), "DELEGATION", delegationId, "REVOKE", reason);

		logger.info("Delegation revoked. Delegation ID: {}", delegationId);

		return new DelegationResponse(revokedDelegation);
	}
}