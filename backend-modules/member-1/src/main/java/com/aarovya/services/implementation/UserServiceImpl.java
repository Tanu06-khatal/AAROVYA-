package com.aarovya.services.implementation;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.AuthFactorDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.UpdateUserRequest;
import com.aarovya.dto.UserResponse;
import com.aarovya.entities.AuthFactor;
import com.aarovya.entities.Role;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuthSessionService;
import com.aarovya.services.UserService;

@Service
@Transactional
public class UserServiceImpl implements UserService {

	private static final Logger logger = LoggerFactory.getLogger(UserServiceImpl.class);

	private final UserDao userDao;
	private final AuthFactorDao authFactorDao;
	private final AuthSessionService authSessionService;

	public UserServiceImpl(UserDao userDao, AuthFactorDao authFactorDao, AuthSessionService authSessionService) {

		this.userDao = userDao;
		this.authFactorDao = authFactorDao;
		this.authSessionService = authSessionService;
	}

	private User findUserForUpdate(Long userId) {

		Optional<User> optionalUser = userDao.findByUserIdForUpdate(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found with ID: " + userId);
		}

		return optionalUser.get();
	}

	private void invalidatePendingFactors(Long userId, String factorType) {

		List<AuthFactor> factors = authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(userId, factorType, "PENDING");

		for (AuthFactor factor : factors) {

			factor.setStatus("REVOKED");

			factor.setChallengeHash(null);
		}

		authFactorDao.saveAllAndFlush(factors);
	}

	@Override
	@Transactional(readOnly = true)
	public UserResponse getUserById(Long userId) {

		logger.info("Fetching user with ID: {}", userId);

		Optional<User> optionalUser = userDao.findById(userId);

		if (optionalUser.isPresent()) {

			User user = optionalUser.get();

			return new UserResponse(user);

		} else {

			throw new ResourceNotFoundException("User not found with ID: " + userId);
		}
	}

	@Override
	@Transactional(readOnly = true)
	public List<UserResponse> getAllUsers() {

		logger.info("Fetching all users");

		List<User> users = userDao.findAll();

		List<UserResponse> responses = new ArrayList<>();

		for (User user : users) {

			UserResponse response = new UserResponse(user);

			responses.add(response);
		}

		return responses;
	}

	@Override
	public UserResponse updateUser(Long userId, UpdateUserRequest updatedUser) {

		logger.info("Updating user with ID: {}", userId);

		User existingUser = findUserForUpdate(userId);

		String phoneNumber = updatedUser.getMobileNumber();

		if (phoneNumber != null) {

			phoneNumber = phoneNumber.trim();

			if (phoneNumber.isBlank()) {

				phoneNumber = null;
			}
		}

		if (phoneNumber != null && userDao.existsByPhoneNumberAndUserIdNot(phoneNumber, userId)) {

			throw new DuplicateResourceException("Mobile number is already registered");
		}

		existingUser.setFullName(updatedUser.getFullName().trim());

		existingUser.setPhoneNumber(phoneNumber);

		User savedUser = userDao.saveAndFlush(existingUser);

		logger.info("User updated successfully. User ID: {}", userId);

		return new UserResponse(savedUser);
	}

	@Override
	public void deactivateUser(Long userId) {

		logger.info("Deactivating user with ID: {}", userId);

		User existingUser = findUserForUpdate(userId);

		for (Role role : existingUser.getRoles()) {

			if ("ADMIN".equals(role.getRoleName())) {

				throw new IllegalArgumentException(
						"Administrator accounts cannot be " + "deactivated through this operation");
			}
		}

		existingUser.setStatus("INACTIVE");

		userDao.saveAndFlush(existingUser);

		invalidatePendingFactors(userId, "PASSWORD_RESET");

		invalidatePendingFactors(userId, "EMAIL_VERIFICATION");

		invalidatePendingFactors(userId, "MFA_LOGIN");

		invalidatePendingFactors(userId, "MFA_SETUP");

		authSessionService.revokeAllSessions(userId);

		logger.info("User deactivated successfully. User ID: {}", userId);
	}
}