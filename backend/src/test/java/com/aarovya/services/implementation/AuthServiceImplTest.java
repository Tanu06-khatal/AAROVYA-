package com.aarovya.services.implementation;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.RoleDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.AuthResponse;
import com.aarovya.dto.LoginRequest;
import com.aarovya.dto.MfaSetupResponse;
import com.aarovya.dto.RefreshTokenRequest;
import com.aarovya.dto.RegisterRequest;
import com.aarovya.dto.RegisterResponse;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.Role;
import com.aarovya.entities.User;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthSessionService;
import com.aarovya.services.EmailVerificationService;
import com.aarovya.services.MfaService;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

	@Mock
	private UserDao userDao;

	@Mock
	private RoleDao roleDao;

	@Mock
	private PatientProfileDao patientProfileDao;

	@Mock
	private PasswordEncoder passwordEncoder;

	@Mock
	private AuthSessionService authSessionService;

	@Mock
	private AuditLogService auditLogService;

	@Mock
	private MfaService mfaService;

	@Mock
	private EmailVerificationService emailVerificationService;

	@InjectMocks
	private AuthServiceImpl authService;

	private Role patientRole;

	private static final String EMAIL = "test@gmail.com";

	private static final String PASSWORD = "TestPassword@123";

	private static final String PASSWORD_HASH = "encoded-password";

	private static final String PHONE_NUMBER = "9876543210";

	@BeforeEach
	void setUp() {

		patientRole = new Role();

		patientRole.setRoleId(1L);
		patientRole.setRoleName("PATIENT");
	}

	private RegisterRequest createRegisterRequest() {

		RegisterRequest request = new RegisterRequest();

		request.setFullName("Test Patient");
		request.setEmail("TEST@gmail.com");
		request.setMobileNumber(PHONE_NUMBER);
		request.setPassword(PASSWORD);
		request.setRoleName("PATIENT");
		request.setDateOfBirth(LocalDate.of(2000, 1, 1));

		return request;
	}

	private LoginRequest createLoginRequest() {

		LoginRequest request = new LoginRequest();

		request.setEmail(EMAIL);
		request.setPassword(PASSWORD);

		return request;
	}

	private User createUser(String status) {

		User user = new User();

		user.setUserId(10L);
		user.setFullName("Test Patient");
		user.setEmail(EMAIL);
		user.setPhoneNumber(PHONE_NUMBER);
		user.setPasswordHash(PASSWORD_HASH);
		user.setStatus(status);

		user.getRoles().add(patientRole);

		return user;
	}

	private void mockUserLookup(User user) {

		when(userDao.findByEmail(user.getEmail())).thenReturn(Optional.of(user));

		when(userDao.findByUserIdForUpdate(user.getUserId())).thenReturn(Optional.of(user));
	}

	@Test
	void registerUserSuccessfully() {

		RegisterRequest request = createRegisterRequest();

		when(userDao.existsByEmail(EMAIL)).thenReturn(false);

		when(userDao.existsByPhoneNumber(PHONE_NUMBER)).thenReturn(false);

		when(roleDao.findByRoleName("PATIENT")).thenReturn(Optional.of(patientRole));

		when(passwordEncoder.encode(PASSWORD)).thenReturn(PASSWORD_HASH);

		when(userDao.saveAndFlush(any(User.class))).thenAnswer(invocation -> {

			User user = invocation.getArgument(0);

			user.setUserId(10L);

			return user;
		});

		when(patientProfileDao.saveAndFlush(any(PatientProfile.class))).thenAnswer(invocation -> {

			PatientProfile profile = invocation.getArgument(0);

			profile.setPatientProfileId(20L);

			return profile;
		});

		RegisterResponse response = authService.register(request);

		assertNotNull(response);

		ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);

		verify(userDao).saveAndFlush(userCaptor.capture());

		User savedUser = userCaptor.getValue();

		assertEquals(10L, savedUser.getUserId());
		assertEquals(EMAIL, savedUser.getEmail());
		assertEquals("Test Patient", savedUser.getFullName());
		assertEquals(PHONE_NUMBER, savedUser.getPhoneNumber());
		assertEquals(PASSWORD_HASH, savedUser.getPasswordHash());
		assertEquals("ACTIVE", savedUser.getStatus());
		assertTrue(savedUser.getRoles().contains(patientRole));

		ArgumentCaptor<PatientProfile> profileCaptor = ArgumentCaptor.forClass(PatientProfile.class);

		verify(patientProfileDao).saveAndFlush(profileCaptor.capture());

		PatientProfile savedProfile = profileCaptor.getValue();

		assertEquals(20L, savedProfile.getPatientProfileId());
		assertEquals(savedUser, savedProfile.getUser());
		assertEquals("Test Patient", savedProfile.getFullName());
		assertEquals(request.getDateOfBirth(), savedProfile.getDateOfBirth());
		assertEquals("en", savedProfile.getPreferredLanguage());
		assertEquals("ACTIVE", savedProfile.getStatus());

		verify(emailVerificationService).createVerificationToken(savedUser);

		verify(auditLogService).logSuccess(10L, 20L, "USER", 10L, "REGISTER", null);

		verify(auditLogService).logSuccess(10L, 20L, "PATIENT_PROFILE", 20L, "CREATE_PROFILE", null);

		verifyNoInteractions(authSessionService, mfaService);
	}

	@Test
	void registerUserRejectsDuplicateEmail() {

		RegisterRequest request = createRegisterRequest();

		when(userDao.existsByEmail(EMAIL)).thenReturn(true);

		assertThrows(IllegalArgumentException.class, () -> authService.register(request));

		verify(userDao, never()).saveAndFlush(any(User.class));

		verifyNoInteractions(patientProfileDao, emailVerificationService, authSessionService);
	}

	@Test
	void registerUserRejectsDuplicateMobileNumber() {

		RegisterRequest request = createRegisterRequest();

		when(userDao.existsByEmail(EMAIL)).thenReturn(false);

		when(userDao.existsByPhoneNumber(PHONE_NUMBER)).thenReturn(true);

		assertThrows(IllegalArgumentException.class, () -> authService.register(request));

		verify(userDao, never()).saveAndFlush(any(User.class));

		verifyNoInteractions(patientProfileDao, emailVerificationService, authSessionService);
	}

	@Test
	void registerUserRejectsPublicAdminRegistration() {

		RegisterRequest request = createRegisterRequest();

		request.setRoleName("ADMIN");

		assertThrows(IllegalArgumentException.class, () -> authService.register(request));

		verify(auditLogService).logDenied(null, null, "USER", null, "REGISTER", "PUBLIC_ROLE_NOT_ALLOWED");

		verifyNoInteractions(userDao, roleDao, patientProfileDao, passwordEncoder, emailVerificationService,
				authSessionService);
	}

	@Test
	void registerUserRejectsPublicDoctorRegistration() {

		RegisterRequest request = createRegisterRequest();

		request.setRoleName("DOCTOR");

		assertThrows(IllegalArgumentException.class, () -> authService.register(request));

		verify(auditLogService).logDenied(null, null, "USER", null, "REGISTER", "PUBLIC_ROLE_NOT_ALLOWED");

		verifyNoInteractions(userDao, patientProfileDao, authSessionService);
	}

	@Test
	void registerUserRejectsPasswordExceeding72Bytes() {

		RegisterRequest request = createRegisterRequest();

		request.setPassword("A".repeat(73));

		assertThrows(IllegalArgumentException.class, () -> authService.register(request));

		verifyNoInteractions(userDao, passwordEncoder, patientProfileDao, authSessionService);
	}

	@Test
	void registerUserRejectsMissingPatientRole() {

		RegisterRequest request = createRegisterRequest();

		when(userDao.existsByEmail(EMAIL)).thenReturn(false);

		when(userDao.existsByPhoneNumber(PHONE_NUMBER)).thenReturn(false);

		when(roleDao.findByRoleName("PATIENT")).thenReturn(Optional.empty());

		assertThrows(ResourceNotFoundException.class, () -> authService.register(request));

		verify(userDao, never()).saveAndFlush(any(User.class));

		verifyNoInteractions(patientProfileDao, emailVerificationService, authSessionService);
	}

	@Test
	void loginUserSuccessfullyWithoutMfa() {

		LoginRequest request = createLoginRequest();

		request.setEmail("TEST@gmail.com");

		User user = createUser("ACTIVE");

		mockUserLookup(user);

		when(passwordEncoder.matches(PASSWORD, PASSWORD_HASH)).thenReturn(true);

		when(emailVerificationService.isEmailVerified(10L)).thenReturn(true);

		when(mfaService.isMfaRequired(user)).thenReturn(false);

		AuthResponse expectedResponse = new AuthResponse("test-access-token", "test-refresh-token", 10L, "Test Patient",
				EMAIL);

		when(authSessionService.createSession(user)).thenReturn(expectedResponse);

		AuthResponse response = authService.login(request);

		assertNotNull(response);
		assertEquals(10L, response.getUserId());
		assertEquals(EMAIL, response.getEmail());
		assertEquals("test-access-token", response.getToken());
		assertEquals("test-refresh-token", response.getRefreshToken());
		assertFalse(response.isMfaRequired());

		verify(authSessionService).createSession(user);

		verify(mfaService, never()).createLoginChallenge(any(User.class));

		verify(auditLogService).logSuccess(10L, null, "USER", 10L, "LOGIN", null);
	}

	@Test
	void loginUserSuccessfullyWithMfaChallenge() {

		LoginRequest request = createLoginRequest();

		User user = createUser("ACTIVE");

		mockUserLookup(user);

		when(passwordEncoder.matches(PASSWORD, PASSWORD_HASH)).thenReturn(true);

		when(emailVerificationService.isEmailVerified(10L)).thenReturn(true);

		when(mfaService.isMfaRequired(user)).thenReturn(true);

		OffsetDateTime expiresAt = OffsetDateTime.now().plusMinutes(5);

		MfaSetupResponse challenge = mock(MfaSetupResponse.class);

		when(challenge.getChallengeId()).thenReturn(50L);

		when(challenge.getExpiresAt()).thenReturn(expiresAt);

		when(mfaService.createLoginChallenge(user)).thenReturn(challenge);

		AuthResponse response = authService.login(request);

		assertNotNull(response);
		assertTrue(response.isMfaRequired());
		assertEquals(50L, response.getChallengeId());
		assertEquals(expiresAt, response.getChallengeExpiresAt());

		assertNull(response.getToken());
		assertNull(response.getRefreshToken());

		verify(mfaService).createLoginChallenge(user);

		verifyNoInteractions(authSessionService);

		verify(auditLogService).logSuccess(10L, null, "USER", 10L, "LOGIN_PASSWORD_VERIFIED", null);
	}

	@Test
	void loginUserRejectsInvalidPassword() {

		LoginRequest request = createLoginRequest();

		request.setPassword("WrongPassword");

		User user = createUser("ACTIVE");

		mockUserLookup(user);

		when(passwordEncoder.matches("WrongPassword", PASSWORD_HASH)).thenReturn(false);

		assertThrows(BadCredentialsException.class, () -> authService.login(request));

		verify(auditLogService).logDenied(null, null, "USER", 10L, "LOGIN", "INVALID_CREDENTIALS");

		verifyNoInteractions(emailVerificationService, mfaService, authSessionService);
	}

	@Test
	void loginUserRejectsInactiveAccount() {

		LoginRequest request = createLoginRequest();

		User user = createUser("INACTIVE");

		mockUserLookup(user);

		when(passwordEncoder.matches(PASSWORD, PASSWORD_HASH)).thenReturn(true);

		assertThrows(BadCredentialsException.class, () -> authService.login(request));

		verify(auditLogService).logDenied(null, null, "USER", 10L, "LOGIN", "INVALID_CREDENTIALS");

		verifyNoInteractions(emailVerificationService, mfaService, authSessionService);
	}

	@Test
	void loginUserRejectsUnverifiedEmail() {

		LoginRequest request = createLoginRequest();

		User user = createUser("ACTIVE");

		mockUserLookup(user);

		when(passwordEncoder.matches(PASSWORD, PASSWORD_HASH)).thenReturn(true);

		when(emailVerificationService.isEmailVerified(10L)).thenReturn(false);

		assertThrows(BadCredentialsException.class, () -> authService.login(request));

		verify(auditLogService).logDenied(null, null, "USER", 10L, "LOGIN", "EMAIL_NOT_VERIFIED");

		verifyNoInteractions(mfaService, authSessionService);
	}

	@Test
	void loginUserRejectsUnknownEmail() {

		LoginRequest request = createLoginRequest();

		when(userDao.findByEmail(EMAIL)).thenReturn(Optional.empty());

		assertThrows(BadCredentialsException.class, () -> authService.login(request));

		verify(auditLogService).logDenied(null, null, "USER", null, "LOGIN", "INVALID_CREDENTIALS");

		verifyNoInteractions(passwordEncoder, emailVerificationService, mfaService, authSessionService);
	}

	@Test
	void loginUserRejectsAccountMissingDuringLock() {

		LoginRequest request = createLoginRequest();

		User user = createUser("ACTIVE");

		when(userDao.findByEmail(EMAIL)).thenReturn(Optional.of(user));

		when(userDao.findByUserIdForUpdate(10L)).thenReturn(Optional.empty());

		assertThrows(BadCredentialsException.class, () -> authService.login(request));

		verifyNoInteractions(passwordEncoder, emailVerificationService, mfaService, authSessionService);
	}

	@Test
	void refreshTokenSuccessfully() {

		RefreshTokenRequest request = mock(RefreshTokenRequest.class);

		when(request.getRefreshToken()).thenReturn("old-refresh-token");

		AuthResponse expectedResponse = new AuthResponse("new-access-token", "new-refresh-token", 10L, "Test Patient",
				EMAIL);

		when(authSessionService.refreshSession("old-refresh-token")).thenReturn(expectedResponse);

		AuthResponse response = authService.refresh(request);

		assertNotNull(response);
		assertEquals("new-access-token", response.getToken());
		assertEquals("new-refresh-token", response.getRefreshToken());
		assertEquals(10L, response.getUserId());

		verify(authSessionService).refreshSession("old-refresh-token");

		verify(auditLogService).logSuccess(10L, null, "AUTH_SESSION", null, "TOKEN_REFRESH", null);
	}

	@Test
	void refreshTokenRejectsInvalidToken() {

		RefreshTokenRequest request = mock(RefreshTokenRequest.class);

		when(request.getRefreshToken()).thenReturn("invalid-refresh-token");

		when(authSessionService.refreshSession("invalid-refresh-token"))
				.thenThrow(new BadCredentialsException("Invalid refresh token"));

		assertThrows(BadCredentialsException.class, () -> authService.refresh(request));

		verify(auditLogService).logDenied(null, null, "AUTH_SESSION", null, "TOKEN_REFRESH", "INVALID_REFRESH_TOKEN");
	}

	@Test
	void logoutUserSuccessfully() {

		RefreshTokenRequest request = mock(RefreshTokenRequest.class);

		when(request.getRefreshToken()).thenReturn("test-refresh-token");

		authService.logout(request);

		verify(authSessionService).revokeSession("test-refresh-token");

		verify(auditLogService).logSuccess(null, null, "AUTH_SESSION", null, "LOGOUT", null);
	}

	@Test
	void logoutRejectsInvalidRefreshToken() {

		RefreshTokenRequest request = mock(RefreshTokenRequest.class);

		when(request.getRefreshToken()).thenReturn("invalid-refresh-token");

		doThrow(new BadCredentialsException("Invalid refresh token")).when(authSessionService)
				.revokeSession("invalid-refresh-token");

		assertThrows(BadCredentialsException.class, () -> authService.logout(request));

		verify(auditLogService).logDenied(null, null, "AUTH_SESSION", null, "LOGOUT", "INVALID_REFRESH_TOKEN");
	}
}