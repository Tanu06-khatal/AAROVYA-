
package com.aarovya.services.implementation;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.UserDao;
import com.aarovya.dto.UpdateUserRequest;
import com.aarovya.dto.UserResponse;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.UserService;

@Service
@Transactional
public class UserServiceImpl implements UserService {

	private static final Logger logger = LoggerFactory.getLogger(UserServiceImpl.class);

	private final UserDao userDao;

	public UserServiceImpl(UserDao userDao) {
		this.userDao = userDao;
	}


	@Override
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

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {
			throw new ResourceNotFoundException("User not found with ID: " + userId);
		}

		User existingUser = optionalUser.get();

		String mobileNumber = updatedUser.getMobileNumber();

		if (mobileNumber != null) {
			mobileNumber = mobileNumber.trim();
		}

		if (mobileNumber != null && mobileNumber.isBlank()) {
			mobileNumber = null;
		}

		if (mobileNumber != null && userDao.existsByMobileNumberAndUserIdNot(mobileNumber, userId)) {

			throw new DuplicateResourceException("Mobile number is already registered");
		}

		existingUser.setFullName(updatedUser.getFullName());
		existingUser.setMobileNumber(mobileNumber);

		User savedUser = userDao.save(existingUser);

		logger.info("User updated successfully. User ID: {}", userId);

		return new UserResponse(savedUser);
	}

	// Deactivate user
	@Override
	public void deactivateUser(Long userId) {

		logger.info("Deactivating user with ID: {}", userId);

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {
			throw new ResourceNotFoundException("User not found with ID: " + userId);
		}

		User existingUser = optionalUser.get();

		existingUser.setEnabled(false);

		userDao.save(existingUser);

		logger.info("User deactivated successfully. User ID: {}", userId);
	}
}
