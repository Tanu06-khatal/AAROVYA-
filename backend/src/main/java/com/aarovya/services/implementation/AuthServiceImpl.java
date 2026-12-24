package com.aarovya.services.implementation;

import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
import com.aarovya.services.AuthService;
import com.aarovya.services.AuthSessionService;
import com.aarovya.services.EmailVerificationService;
import com.aarovya.services.MfaService;

@Service
@Transactional
public class AuthServiceImpl implements AuthService {

	private final UserDao userDao;
	private final RoleDao roleDao;
	private final PatientProfileDao patientProfileDao;
	private final PasswordEncoder passwordEncoder;
	private final AuthSessionService authSessionService;
	private final AuditLogService auditLogService;
	private final MfaService mfaService;
	private final EmailVerificationService emailVerificationService;

	public AuthServiceImpl(UserDao userDao, RoleDao roleDao, PatientProfileDao patientProfileDao,
			PasswordEncoder passwordEncoder, AuthSessionService authSessionService, AuditLogService auditLogService,
			MfaService mfaService, EmailVerificationService emailVerificationService) {

		this.userDao = userDao;
		this.roleDao = roleDao;
		this.patientProfileDao = patientProfileDao;
		this.passwordEncoder = passwordEncoder;
		this.authSessionService = authSessionService;
		this.auditLogService = auditLogService;
		this.mfaService = mfaService;
		this.emailVerificationService = emailVerificationService;
	}

	private AuthResponse generateAuthResponse(User user) {

		return authSessionService.createSession(user);
	}

	@Override
	public RegisterResponse register(RegisterRequest request) {

		String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

		String phoneNumber = request.getMobileNumber();

		if (phoneNumber != null) {

			phoneNumber = phoneNumber.trim();

			if (phoneNumber.isEmpty()) {

				phoneNumber = null;
			}
		}

		String roleName = request.getRoleName().trim().toUpperCase(Locale.ROOT);

		if (!"PATIENT".equals(roleName)) {

			auditLogService.logDenied(null, null, "USER", null, "REGISTER", "PUBLIC_ROLE_NOT_ALLOWED");

			throw new IllegalArgumentException("Public registration is allowed only for patients");
		}

		if (request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {

			throw new IllegalArgumentException("Password must not exceed 72 bytes");
		}

		if (userDao.existsByEmail(email)) {

			throw new IllegalArgumentException("Email already registered");
		}

		if (phoneNumber != null && userDao.existsByPhoneNumber(phoneNumber)) {

			throw new IllegalArgumentException("Mobile number already registered");
		}

		Optional<Role> optionalRole = roleDao.findByRoleName(roleName);

		if (!optionalRole.isPresent()) {

			throw new ResourceNotFoundException("Role not found");
		}

		Role role = optionalRole.get();

		Set<Role> roles = new HashSet<>();

		roles.add(role);

		User user = new User();

		user.setFullName(request.getFullName().trim());

		user.setEmail(email);

		user.setPhoneNumber(phoneNumber);

		user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

		user.setStatus("ACTIVE");

		user.setRoles(roles);

		User savedUser = userDao.saveAndFlush(user);

		PatientProfile patientProfile = new PatientProfile();

		patientProfile.setUser(savedUser);

		patientProfile.setFullName(savedUser.getFullName());

		patientProfile.setDateOfBirth(request.getDateOfBirth());

		patientProfile.setPreferredLanguage("en");

		patientProfile.setStatus("ACTIVE");

		PatientProfile savedProfile = patientProfileDao.saveAndFlush(patientProfile);

		emailVerificationService.createVerificationToken(savedUser);

		auditLogService.logSuccess(savedUser.getUserId(), savedProfile.getPatientProfileId(), "USER",
				savedUser.getUserId(), "REGISTER", null);

		auditLogService.logSuccess(savedUser.getUserId(), savedProfile.getPatientProfileId(), "PATIENT_PROFILE",
				savedProfile.getPatientProfileId(), "CREATE_PROFILE", null);

		return new RegisterResponse(savedUser.getUserId(), savedProfile.getPatientProfileId(), savedUser.getFullName(),
				savedUser.getEmail(), roleName, false, "Registration successful. Please verify your email.");
	}

	@Override
	public AuthResponse login(LoginRequest request) {

		String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

		Optional<User> optionalUser = userDao.findByEmail(email);

		if (!optionalUser.isPresent()) {

			auditLogService.logDenied(null, null, "USER", null, "LOGIN", "INVALID_CREDENTIALS");

			throw new BadCredentialsException("Invalid email or password");
		}

		User user = userDao.findByUserIdForUpdate(optionalUser.get().getUserId())
				.orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

		if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())
				|| !"ACTIVE".equals(user.getStatus())) {

			auditLogService.logDenied(null, null, "USER", user.getUserId(), "LOGIN", "INVALID_CREDENTIALS");

			throw new BadCredentialsException("Invalid email or password");
		}

		if (!emailVerificationService.isEmailVerified(user.getUserId())) {

			auditLogService.logDenied(null, null, "USER", user.getUserId(), "LOGIN", "EMAIL_NOT_VERIFIED");

			throw new BadCredentialsException("Email verification is required");
		}

		if (mfaService.isMfaRequired(user)) {

			MfaSetupResponse challenge = mfaService.createLoginChallenge(user);

			auditLogService.logSuccess(user.getUserId(), null, "USER", user.getUserId(), "LOGIN_PASSWORD_VERIFIED",
					null);

			return new AuthResponse(challenge.getChallengeId(), challenge.getExpiresAt());
		}

		AuthResponse response = generateAuthResponse(user);

		auditLogService.logSuccess(user.getUserId(), null, "USER", user.getUserId(), "LOGIN", null);

		return response;
	}

	@Override
	public AuthResponse refresh(RefreshTokenRequest request) {

		try {

			AuthResponse response = authSessionService.refreshSession(request.getRefreshToken());

			auditLogService.logSuccess(response.getUserId(), null, "AUTH_SESSION", null, "TOKEN_REFRESH", null);

			return response;

		} catch (BadCredentialsException exception) {

			auditLogService.logDenied(null, null, "AUTH_SESSION", null, "TOKEN_REFRESH", "INVALID_REFRESH_TOKEN");

			throw exception;
		}
	}

	@Override
	public void logout(RefreshTokenRequest request) {

		try {

			authSessionService.revokeSession(request.getRefreshToken());

			auditLogService.logSuccess(null, null, "AUTH_SESSION", null, "LOGOUT", null);

		} catch (BadCredentialsException exception) {

			auditLogService.logDenied(null, null, "AUTH_SESSION", null, "LOGOUT", "INVALID_REFRESH_TOKEN");

			throw exception;
		}
	}
}