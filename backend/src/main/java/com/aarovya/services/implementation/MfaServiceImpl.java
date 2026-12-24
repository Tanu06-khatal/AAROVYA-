package com.aarovya.services.implementation;

import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.aarovya.dao.AuthFactorDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.AuthResponse;
import com.aarovya.dto.MfaSetupRequest;
import com.aarovya.dto.MfaSetupResponse;
import com.aarovya.dto.MfaVerifyRequest;
import com.aarovya.entities.AuthFactor;
import com.aarovya.entities.Role;
import com.aarovya.entities.User;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthSessionService;
import com.aarovya.services.EmailService;
import com.aarovya.services.MfaService;

@Service
@Transactional
public class MfaServiceImpl implements MfaService {

	private static final String EMAIL_OTP = "EMAIL_OTP";

	private static final String MFA_SETUP = "MFA_SETUP";

	private static final String MFA_LOGIN = "MFA_LOGIN";

	private static final int MAX_ATTEMPTS = 5;

	private static final int OTP_EXPIRATION_MINUTES = 5;

	private final AuthFactorDao authFactorDao;
	private final UserDao userDao;
	private final PasswordEncoder passwordEncoder;
	private final EmailService emailService;
	private final AuthSessionService authSessionService;
	private final AuditLogService auditLogService;

	private final SecureRandom secureRandom = new SecureRandom();

	public MfaServiceImpl(AuthFactorDao authFactorDao, UserDao userDao, PasswordEncoder passwordEncoder,
			EmailService emailService, AuthSessionService authSessionService, AuditLogService auditLogService) {

		this.authFactorDao = authFactorDao;
		this.userDao = userDao;
		this.passwordEncoder = passwordEncoder;
		this.emailService = emailService;
		this.authSessionService = authSessionService;
		this.auditLogService = auditLogService;
	}

	private User findUser(Long userId) {

		Optional<User> optionalUser = userDao.findByUserIdForUpdate(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	private String generateOtp() {

		int otp = secureRandom.nextInt(1000000);

		return String.format(Locale.ROOT, "%06d", otp);
	}

	private void invalidatePreviousChallenges(Long userId, String factorType) {

		List<AuthFactor> factors = authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(userId, factorType, "PENDING");

		for (AuthFactor factor : factors) {

			factor.setStatus("REVOKED");

			factor.setChallengeHash(null);
		}

		authFactorDao.saveAllAndFlush(factors);
	}

	private void sendOtpAfterCommit(String email, String otp) {

		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {

			@Override
			public void afterCommit() {

				emailService.sendOtpEmail(email, otp);
			}
		});
	}

	private MfaSetupResponse createChallenge(User user, String factorType) {

		if (!"ACTIVE".equals(user.getStatus())) {

			throw new BadCredentialsException("Invalid authentication credentials");
		}

		invalidatePreviousChallenges(user.getUserId(), factorType);

		String otp = generateOtp();

		AuthFactor factor = new AuthFactor();

		factor.setUser(user);

		factor.setFactorType(factorType);

		factor.setChallengeHash(passwordEncoder.encode(otp));

		factor.setExpiresAt(OffsetDateTime.now().plusMinutes(OTP_EXPIRATION_MINUTES));

		factor.setFailedAttempts(0);

		factor.setStatus("PENDING");

		AuthFactor savedFactor = authFactorDao.saveAndFlush(factor);

		auditLogService.logSuccess(user.getUserId(), null, "AUTH_FACTOR", savedFactor.getFactorId(),
				"MFA_CHALLENGE_CREATED", null);

		sendOtpAfterCommit(user.getEmail(), otp);

		return new MfaSetupResponse(savedFactor.getFactorId(), EMAIL_OTP, "Verification code requested",
				savedFactor.getExpiresAt());
	}

	private AuthFactor validateChallenge(MfaVerifyRequest request, String expectedFactorType, Long expectedUserId) {

		Optional<AuthFactor> existingFactor = authFactorDao.findById(request.getChallengeId());

		if (!existingFactor.isPresent()) {

			throw new BadCredentialsException("Invalid verification challenge");
		}

		Long challengeUserId = existingFactor.get().getUser().getUserId();

		if (expectedUserId != null && !expectedUserId.equals(challengeUserId)) {

			throw new BadCredentialsException("Invalid verification challenge");
		}

		User user = userDao.findByUserIdForUpdate(challengeUserId)
				.orElseThrow(() -> new BadCredentialsException("Invalid verification challenge"));

		Optional<AuthFactor> optionalFactor = authFactorDao.findByFactorIdForUpdate(request.getChallengeId());

		if (!optionalFactor.isPresent()) {

			throw new BadCredentialsException("Invalid verification challenge");
		}

		AuthFactor factor = optionalFactor.get();

		if (!challengeUserId.equals(factor.getUser().getUserId()) || !expectedFactorType.equals(factor.getFactorType())
				|| !"PENDING".equals(factor.getStatus()) || !"ACTIVE".equals(user.getStatus())
				|| factor.getChallengeHash() == null || factor.getExpiresAt() == null
				|| !factor.getExpiresAt().isAfter(OffsetDateTime.now()) || factor.getFailedAttempts() >= MAX_ATTEMPTS) {

			throw new BadCredentialsException("Invalid or expired verification challenge");
		}

		if (!passwordEncoder.matches(request.getCode(), factor.getChallengeHash())) {

			int failedAttempts = factor.getFailedAttempts() + 1;

			factor.setFailedAttempts(failedAttempts);

			if (failedAttempts >= MAX_ATTEMPTS) {

				factor.setStatus("LOCKED");

				factor.setChallengeHash(null);
			}

			authFactorDao.saveAndFlush(factor);

			auditLogService.logDenied(null, null, "AUTH_FACTOR", factor.getFactorId(), "MFA_VERIFY", "INVALID_OTP");

			throw new BadCredentialsException("Invalid verification code");
		}

		return factor;
	}

	private void consumeChallenge(AuthFactor factor) {

		factor.setStatus("USED");

		factor.setVerifiedAt(OffsetDateTime.now());

		factor.setChallengeHash(null);

		authFactorDao.saveAndFlush(factor);
	}

	@Override
	@Transactional(readOnly = true)
	public boolean isMfaRequired(User user) {

		for (Role role : user.getRoles()) {

			String roleName = role.getRoleName();

			if ("ADMIN".equals(roleName) || "DOCTOR".equals(roleName) || "LABORATORY".equals(roleName)
					|| "LAB".equals(roleName)) {

				return true;
			}
		}

		return authFactorDao.existsByUser_UserIdAndFactorTypeAndStatus(user.getUserId(), EMAIL_OTP, "VERIFIED");
	}

	@Override
	@Transactional(readOnly = true)
	public boolean isMfaRequiredForUser(Long userId) {
		return isMfaRequired(findUser(userId));
	}

	@Override
	public MfaSetupResponse setupMfa(Long userId, MfaSetupRequest request) {

		if (!EMAIL_OTP.equals(request.getFactorType())) {

			throw new IllegalArgumentException("Unsupported MFA factor type");
		}

		User user = findUser(userId);

		return createChallenge(user, MFA_SETUP);
	}

	@Override
	public MfaSetupResponse createLoginChallenge(User user) {

		User activeUser = findUser(user.getUserId());

		return createChallenge(activeUser, MFA_LOGIN);
	}

	@Override
	@Transactional(noRollbackFor = BadCredentialsException.class)
	public void verifySetup(Long userId, MfaVerifyRequest request) {

		AuthFactor challenge = validateChallenge(request, MFA_SETUP, userId);

		User user = challenge.getUser();

		consumeChallenge(challenge);

		boolean alreadyEnabled = authFactorDao.existsByUser_UserIdAndFactorTypeAndStatus(userId, EMAIL_OTP, "VERIFIED");

		if (!alreadyEnabled) {

			AuthFactor factor = new AuthFactor();

			factor.setUser(user);

			factor.setFactorType(EMAIL_OTP);

			factor.setStatus("VERIFIED");

			factor.setVerifiedAt(OffsetDateTime.now());

			factor.setFailedAttempts(0);

			authFactorDao.saveAndFlush(factor);
		}

		invalidatePreviousChallenges(userId, MFA_LOGIN);

		authSessionService.revokeAllSessions(userId);

		auditLogService.logSuccess(userId, null, "AUTH_FACTOR", challenge.getFactorId(), "MFA_ENABLED", null);
	}

	@Override
	@Transactional(noRollbackFor = BadCredentialsException.class)
	public AuthResponse verifyLogin(MfaVerifyRequest request) {

		AuthFactor challenge = validateChallenge(request, MFA_LOGIN, null);

		User user = challenge.getUser();

		consumeChallenge(challenge);

		AuthResponse response = authSessionService.createSession(user, OffsetDateTime.now());

		auditLogService.logSuccess(user.getUserId(), null, "AUTH_FACTOR", challenge.getFactorId(), "MFA_LOGIN_SUCCESS",
				null);

		return response;
	}
}