package com.aarovya.services.implementation;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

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

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

	@Mock
	private UserDao userDao;

	@Mock
	private AuthFactorDao authFactorDao;

	@Mock
	private AuthSessionService authSessionService;

	@InjectMocks
	private UserServiceImpl userService;

	private User user;

	@BeforeEach
	void setUp() {

		user = new User();

		user.setUserId(1L);
		user.setFullName("Test Patient");
		user.setEmail("test@gmail.com");
		user.setPhoneNumber("9876543210");
		user.setStatus("ACTIVE");

		Role patientRole = new Role();

		patientRole.setRoleId(1L);
		patientRole.setRoleName("PATIENT");

		user.getRoles().add(patientRole);
	}

	@Test
	void deactivateUserSuccessfully() {

		when(userDao.findByUserIdForUpdate(1L)).thenReturn(Optional.of(user));

		when(authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(eq(1L), anyString(), eq("PENDING")))
				.thenReturn(new ArrayList<>());

		userService.deactivateUser(1L);

		assertEquals("INACTIVE", user.getStatus());

		verify(userDao).saveAndFlush(user);

		verify(authFactorDao).findByUser_UserIdAndFactorTypeAndStatus(1L, "PASSWORD_RESET", "PENDING");

		verify(authFactorDao).findByUser_UserIdAndFactorTypeAndStatus(1L, "EMAIL_VERIFICATION", "PENDING");

		verify(authFactorDao).findByUser_UserIdAndFactorTypeAndStatus(1L, "MFA_LOGIN", "PENDING");

		verify(authFactorDao).findByUser_UserIdAndFactorTypeAndStatus(1L, "MFA_SETUP", "PENDING");

		verify(authFactorDao, times(4)).saveAllAndFlush(anyList());

		verify(authSessionService).revokeAllSessions(1L);
	}

	@Test
	void deactivateUserInvalidatesPendingAuthenticationFactors() {

		AuthFactor passwordResetFactor = new AuthFactor();

		passwordResetFactor.setStatus("PENDING");
		passwordResetFactor.setChallengeHash("test-reset-hash");

		List<AuthFactor> passwordResetFactors = new ArrayList<>();

		passwordResetFactors.add(passwordResetFactor);

		when(userDao.findByUserIdForUpdate(1L)).thenReturn(Optional.of(user));

		when(authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(1L, "PASSWORD_RESET", "PENDING"))
				.thenReturn(passwordResetFactors);

		when(authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(1L, "EMAIL_VERIFICATION", "PENDING"))
				.thenReturn(new ArrayList<>());

		when(authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(1L, "MFA_LOGIN", "PENDING"))
				.thenReturn(new ArrayList<>());

		when(authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(1L, "MFA_SETUP", "PENDING"))
				.thenReturn(new ArrayList<>());

		userService.deactivateUser(1L);

		assertEquals("INACTIVE", user.getStatus());

		assertEquals("REVOKED", passwordResetFactor.getStatus());

		assertNull(passwordResetFactor.getChallengeHash());

		verify(authFactorDao).saveAllAndFlush(passwordResetFactors);

		verify(authSessionService).revokeAllSessions(1L);
	}

	@Test
	void deactivateUserThrowsExceptionWhenUserDoesNotExist() {

		when(userDao.findByUserIdForUpdate(99L)).thenReturn(Optional.empty());

		assertThrows(ResourceNotFoundException.class, () -> userService.deactivateUser(99L));

		verify(userDao, never()).saveAndFlush(any(User.class));

		verifyNoInteractions(authFactorDao, authSessionService);
	}

	@Test
	void deactivateUserRejectsAdministratorAccount() {

		Role adminRole = new Role();

		adminRole.setRoleId(2L);
		adminRole.setRoleName("ADMIN");

		user.getRoles().add(adminRole);

		when(userDao.findByUserIdForUpdate(1L)).thenReturn(Optional.of(user));

		assertThrows(IllegalArgumentException.class, () -> userService.deactivateUser(1L));

		assertEquals("ACTIVE", user.getStatus());

		verify(userDao, never()).saveAndFlush(any(User.class));

		verifyNoInteractions(authFactorDao, authSessionService);
	}

	@Test
	void getUserByIdSuccessfully() {

		when(userDao.findById(1L)).thenReturn(Optional.of(user));

		UserResponse result = userService.getUserById(1L);

		assertNotNull(result);

		assertEquals(1L, result.getUserId());

		assertEquals("Test Patient", result.getFullName());

		assertEquals("test@gmail.com", result.getEmail());

		assertEquals("9876543210", result.getMobileNumber());

		assertTrue(result.isEnabled());

		verify(userDao).findById(1L);
	}

	@Test
	void getUserByIdThrowsExceptionWhenUserDoesNotExist() {

		when(userDao.findById(99L)).thenReturn(Optional.empty());

		assertThrows(ResourceNotFoundException.class, () -> userService.getUserById(99L));
	}

	@Test
	void getInactiveUserReturnsDisabledResponse() {

		user.setStatus("INACTIVE");

		when(userDao.findById(1L)).thenReturn(Optional.of(user));

		UserResponse result = userService.getUserById(1L);

		assertNotNull(result);

		assertFalse(result.isEnabled());
	}

	@Test
	void getAllUsersSuccessfully() {

		List<User> users = new ArrayList<>();

		users.add(user);

		when(userDao.findAll()).thenReturn(users);

		List<UserResponse> responses = userService.getAllUsers();

		assertNotNull(responses);

		assertEquals(1, responses.size());

		assertEquals(1L, responses.get(0).getUserId());

		assertEquals("test@gmail.com", responses.get(0).getEmail());

		verify(userDao).findAll();
	}

	@Test
	void getAllUsersReturnsEmptyList() {

		when(userDao.findAll()).thenReturn(new ArrayList<>());

		List<UserResponse> responses = userService.getAllUsers();

		assertNotNull(responses);

		assertTrue(responses.isEmpty());
	}

	@Test
	void updateUserSuccessfully() {

		UpdateUserRequest request = new UpdateUserRequest();

		request.setFullName("Updated Patient");
		request.setMobileNumber("9123456780");

		when(userDao.findByUserIdForUpdate(1L)).thenReturn(Optional.of(user));

		when(userDao.existsByPhoneNumberAndUserIdNot("9123456780", 1L)).thenReturn(false);

		when(userDao.saveAndFlush(user)).thenReturn(user);

		UserResponse response = userService.updateUser(1L, request);

		assertNotNull(response);

		assertEquals("Updated Patient", response.getFullName());

		assertEquals("9123456780", response.getMobileNumber());

		assertEquals("test@gmail.com", response.getEmail());

		assertTrue(response.isEnabled());

		verify(userDao).saveAndFlush(user);
	}

	@Test
	void updateUserRejectsDuplicateMobileNumber() {

		UpdateUserRequest request = new UpdateUserRequest();

		request.setFullName("Updated Patient");
		request.setMobileNumber("9123456780");

		when(userDao.findByUserIdForUpdate(1L)).thenReturn(Optional.of(user));

		when(userDao.existsByPhoneNumberAndUserIdNot("9123456780", 1L)).thenReturn(true);

		assertThrows(DuplicateResourceException.class, () -> userService.updateUser(1L, request));

		assertEquals("Test Patient", user.getFullName());

		assertEquals("9876543210", user.getPhoneNumber());

		verify(userDao, never()).saveAndFlush(any(User.class));
	}

	@Test
	void updateUserThrowsExceptionWhenUserDoesNotExist() {

		UpdateUserRequest request = new UpdateUserRequest();

		request.setFullName("Updated Patient");
		request.setMobileNumber("9123456780");

		when(userDao.findByUserIdForUpdate(99L)).thenReturn(Optional.empty());

		assertThrows(ResourceNotFoundException.class, () -> userService.updateUser(99L, request));

		verify(userDao, never()).saveAndFlush(any(User.class));
	}

	@Test
	void updateUserWithBlankMobileNumber() {

		UpdateUserRequest request = new UpdateUserRequest();

		request.setFullName("Updated Patient");
		request.setMobileNumber("   ");

		when(userDao.findByUserIdForUpdate(1L)).thenReturn(Optional.of(user));

		when(userDao.saveAndFlush(user)).thenReturn(user);

		UserResponse response = userService.updateUser(1L, request);

		assertNotNull(response);

		assertNull(response.getMobileNumber());

		assertNull(user.getPhoneNumber());

		verify(userDao, never()).existsByPhoneNumberAndUserIdNot(anyString(), anyLong());

		verify(userDao).saveAndFlush(user);
	}
}