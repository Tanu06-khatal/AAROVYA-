package com.aarovya.services.implementation;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.AuthFactorDao;
import com.aarovya.dao.RoleDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.RoleResponse;
import com.aarovya.entities.AuthFactor;
import com.aarovya.entities.Role;
import com.aarovya.entities.User;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthSessionService;
import com.aarovya.services.RoleService;

@Service
@Transactional
public class RoleServiceImpl implements RoleService {

	private static final Set<String> ASSIGNABLE_ROLES = Set.of("PATIENT", "DOCTOR", "LABORATORY");

	private final RoleDao roleDao;
	private final UserDao userDao;
	private final AuthFactorDao authFactorDao;
	private final AuthSessionService authSessionService;
	private final AuditLogService auditLogService;

	public RoleServiceImpl(RoleDao roleDao, UserDao userDao, AuthFactorDao authFactorDao,
			AuthSessionService authSessionService, AuditLogService auditLogService) {

		this.roleDao = roleDao;
		this.userDao = userDao;
		this.authFactorDao = authFactorDao;
		this.authSessionService = authSessionService;
		this.auditLogService = auditLogService;
	}

	private User findUser(Long userId) {

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	private User findUserForUpdate(Long userId) {

		Optional<User> optionalUser = userDao.findByUserIdForUpdate(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	private Role findRole(String roleName) {

		if (roleName == null || roleName.isBlank()) {

			throw new IllegalArgumentException("Role name is required");
		}

		String normalizedRoleName = roleName.trim().toUpperCase(Locale.ROOT);

		Optional<Role> optionalRole = roleDao.findByRoleName(normalizedRoleName);

		if (!optionalRole.isPresent()) {

			throw new ResourceNotFoundException("Role not found");
		}

		return optionalRole.get();
	}

	private boolean hasRole(User user, String roleName) {

		for (Role role : user.getRoles()) {

			if (roleName.equals(role.getRoleName())) {

				return true;
			}
		}

		return false;
	}

	private void validateAdmin(Long actorId) {

		User actor = findUser(actorId);

		if (!"ACTIVE".equals(actor.getStatus()) || !hasRole(actor, "ADMIN")) {

			throw new AccessDeniedException("Administrator access is required");
		}
	}

	private void validateRoleModification(User user, Role role, Long actorId) {

		if (user.getUserId().equals(actorId)) {

			throw new AccessDeniedException("You cannot modify your own roles");
		}

		if (hasRole(user, "ADMIN")) {

			throw new AccessDeniedException("Administrator roles cannot be modified");
		}

		if (!ASSIGNABLE_ROLES.contains(role.getRoleName())) {

			throw new AccessDeniedException("This role cannot be modified");
		}
	}

	private void invalidatePendingMfaChallenges(Long userId) {

		List<String> factorTypes = List.of("MFA_LOGIN", "MFA_SETUP");

		for (String factorType : factorTypes) {

			List<AuthFactor> factors = authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(userId, factorType,
					"PENDING");

			for (AuthFactor factor : factors) {

				factor.setStatus("REVOKED");

				factor.setChallengeHash(null);
			}

			authFactorDao.saveAllAndFlush(factors);
		}
	}

	@Override
	public List<RoleResponse> getAllRoles(Long actorId) {

		try {

			validateAdmin(actorId);

			List<Role> roles = roleDao.findAll();

			List<RoleResponse> responses = new ArrayList<>();

			for (Role role : roles) {

				responses.add(new RoleResponse(role));
			}

			auditLogService.logSuccess(actorId, null, "ROLE", null, "VIEW_ALL_ROLES", null);

			return responses;

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(actorId, null, "ROLE", null, "VIEW_ALL_ROLES", "ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public List<RoleResponse> getUserRoles(Long userId, Long actorId) {

		try {

			User actor = findUser(actorId);

			if (!"ACTIVE".equals(actor.getStatus())) {

				throw new AccessDeniedException("User account is not active");
			}

			if (!userId.equals(actorId)) {

				validateAdmin(actorId);
			}

			User user = findUser(userId);

			List<RoleResponse> responses = new ArrayList<>();

			for (Role role : user.getRoles()) {

				responses.add(new RoleResponse(role));
			}

			auditLogService.logSuccess(actorId, null, "USER", userId, "VIEW_USER_ROLES", null);

			return responses;

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(actorId, null, "USER", userId, "VIEW_USER_ROLES", "ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public void assignRole(Long userId, String roleName, Long actorId) {

		try {

			validateAdmin(actorId);

			User user = findUserForUpdate(userId);

			Role role = findRole(roleName);

			validateRoleModification(user, role, actorId);

			if (!"ACTIVE".equals(user.getStatus())) {

				throw new IllegalArgumentException("User account is not active");
			}

			if (hasRole(user, role.getRoleName())) {

				return;
			}

			user.getRoles().add(role);

			userDao.saveAndFlush(user);

			invalidatePendingMfaChallenges(userId);

			authSessionService.revokeAllSessions(userId);

			auditLogService.logSuccess(actorId, null, "USER", userId, "ASSIGN_ROLE", role.getRoleName());

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(actorId, null, "USER", userId, "ASSIGN_ROLE", "ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public void removeRole(Long userId, String roleName, Long actorId) {

		try {

			validateAdmin(actorId);

			User user = findUserForUpdate(userId);

			Role role = findRole(roleName);

			validateRoleModification(user, role, actorId);

			if (!hasRole(user, role.getRoleName())) {

				return;
			}

			if (user.getRoles().size() <= 1) {

				throw new IllegalArgumentException("User must have at least one role");
			}

			Role roleToRemove = null;

			for (Role assignedRole : user.getRoles()) {

				if (role.getRoleName().equals(assignedRole.getRoleName())) {

					roleToRemove = assignedRole;

					break;
				}
			}

			if (roleToRemove != null) {

				user.getRoles().remove(roleToRemove);
			}

			userDao.saveAndFlush(user);

			invalidatePendingMfaChallenges(userId);

			authSessionService.revokeAllSessions(userId);

			auditLogService.logSuccess(actorId, null, "USER", userId, "REMOVE_ROLE", role.getRoleName());

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(actorId, null, "USER", userId, "REMOVE_ROLE", "ACCESS_DENIED");

			throw exception;
		}
	}
}