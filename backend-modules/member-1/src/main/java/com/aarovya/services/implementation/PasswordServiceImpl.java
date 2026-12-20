package com.aarovya.services.implementation;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.aarovya.dao.AuthFactorDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.ChangePasswordRequest;
import com.aarovya.dto.ForgotPasswordRequest;
import com.aarovya.dto.ResetPasswordRequest;
import com.aarovya.entities.AuthFactor;
import com.aarovya.entities.User;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthSessionService;
import com.aarovya.services.EmailService;
import com.aarovya.services.PasswordService;

@Service
@Transactional
public class PasswordServiceImpl implements PasswordService {

	private static final String PASSWORD_RESET = "PASSWORD_RESET";

	private final UserDao userDao;
	private final AuthFactorDao authFactorDao;
	private final PasswordEncoder passwordEncoder;
	private final AuthSessionService authSessionService;
	private final EmailService emailService;
	private final AuditLogService auditLogService;

	private final SecureRandom secureRandom = new SecureRandom();

	@Value("${app.password-reset.expiration-minutes:15}")
	private long resetExpirationMinutes;

	public PasswordServiceImpl(UserDao userDao, AuthFactorDao authFactorDao, PasswordEncoder passwordEncoder,
			AuthSessionService authSessionService, EmailService emailService, AuditLogService auditLogService) {

		this.userDao = userDao;
		this.authFactorDao = authFactorDao;
		this.passwordEncoder = passwordEncoder;
		this.authSessionService = authSessionService;
		this.emailService = emailService;
		this.auditLogService = auditLogService;
	}

	private String generateToken() {

		byte[] tokenBytes = new byte[32];

		secureRandom.nextBytes(tokenBytes);

		return Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);
	}

	private String hashToken(String token) {

		try {

			MessageDigest messageDigest = MessageDigest.getInstance("SHA-256");

			byte[] hashedBytes = messageDigest.digest(token.getBytes(StandardCharsets.UTF_8));

			return Base64.getUrlEncoder().withoutPadding().encodeToString(hashedBytes);

		} catch (NoSuchAlgorithmException exception) {

			throw new IllegalStateException("Token hashing failed", exception);
		}
	}

	private void validateNewPassword(String password) {

		if (password == null || password.isBlank() || password.length() < 12) {

			throw new IllegalArgumentException("Password must contain at least 12 characters");
		}

		if (password.getBytes(StandardCharsets.UTF_8).length > 72) {

			throw new IllegalArgumentException("Password must not exceed 72 UTF-8 bytes");
		}
	}

	private void invalidatePendingFactors(Long userId, String factorType) {

		List<AuthFactor> factors = authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(userId, factorType, "PENDING");

		for (AuthFactor factor : factors) {

			factor.setStatus("REVOKED");

			factor.setChallengeHash(null);
		}

		authFactorDao.saveAllAndFlush(factors);
	}

	private void invalidateAuthentication(Long userId) {

		invalidatePendingFactors(userId, PASSWORD_RESET);

		invalidatePendingFactors(userId, "MFA_LOGIN");

		invalidatePendingFactors(userId, "MFA_SETUP");

		authSessionService.revokeAllSessions(userId);
	}

	private User findUser(Long userId) {

		Optional<User> optionalUser = userDao.findByUserIdForUpdate(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	private void sendResetEmailAfterCommit(String email, String token) {

		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {

			@Override
			public void afterCommit() {

				emailService.sendPasswordResetEmail(email, token);
			}
		});
	}

	@Override
	public void forgotPassword(ForgotPasswordRequest request) {

		String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

		Optional<User> optionalUser = userDao.findByEmail(email);

		if (!optionalUser.isPresent()) {

			return;
		}

		User user = findUser(optionalUser.get().getUserId());

		if (!"ACTIVE".equals(user.getStatus())) {

			return;
		}

		invalidatePendingFactors(user.getUserId(), PASSWORD_RESET);

		String token = generateToken();

		AuthFactor factor = new AuthFactor();

		factor.setUser(user);

		factor.setFactorType(PASSWORD_RESET);

		factor.setChallengeHash(hashToken(token));

		factor.setExpiresAt(OffsetDateTime.now().plusMinutes(resetExpirationMinutes));

		factor.setStatus("PENDING");

		factor.setFailedAttempts(0);

		AuthFactor savedFactor = authFactorDao.saveAndFlush(factor);

		auditLogService.logSuccess(null, null, "AUTH_FACTOR", savedFactor.getFactorId(), "PASSWORD_RESET_REQUEST",
				null);

		sendResetEmailAfterCommit(user.getEmail(), token);
	}

	@Override
	public void resetPassword(ResetPasswordRequest request) {

		validateNewPassword(request.getNewPassword());

		String tokenHash = hashToken(request.getToken());

		Optional<Long> optionalUserId = authFactorDao.findUserIdByChallengeHash(tokenHash, PASSWORD_RESET);

		if (!optionalUserId.isPresent()) {

			auditLogService.logDenied(null, null, "AUTH_FACTOR", null, "PASSWORD_RESET", "INVALID_RESET_TOKEN");

			throw new IllegalArgumentException("Invalid or expired reset token");
		}

		User user = findUser(optionalUserId.get());

		Optional<AuthFactor> optionalFactor = authFactorDao.findByChallengeHashForUpdate(tokenHash, PASSWORD_RESET);

		if (!optionalFactor.isPresent()) {

			throw new IllegalArgumentException("Invalid or expired reset token");
		}

		AuthFactor factor = optionalFactor.get();

		OffsetDateTime now = OffsetDateTime.now();

		if (!user.getUserId().equals(factor.getUser().getUserId()) || !"PENDING".equals(factor.getStatus())
				|| factor.getExpiresAt() == null || !factor.getExpiresAt().isAfter(now)
				|| !"ACTIVE".equals(user.getStatus())) {

			auditLogService.logDenied(null, null, "AUTH_FACTOR", factor.getFactorId(), "PASSWORD_RESET",
					"INVALID_RESET_TOKEN");

			throw new IllegalArgumentException("Invalid or expired reset token");
		}

		if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {

			throw new IllegalArgumentException("New password must differ from the current password");
		}

		user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));

		userDao.saveAndFlush(user);

		factor.setStatus("USED");

		factor.setVerifiedAt(now);

		factor.setChallengeHash(null);

		authFactorDao.saveAndFlush(factor);

		invalidateAuthentication(user.getUserId());

		auditLogService.logSuccess(user.getUserId(), null, "AUTH_FACTOR", factor.getFactorId(), "PASSWORD_RESET", null);
	}

	@Override
	public void changePassword(Long userId, ChangePasswordRequest request) {

		User user = findUser(userId);

		if (!"ACTIVE".equals(user.getStatus())) {

			auditLogService.logDenied(null, null, "USER", userId, "PASSWORD_CHANGE", "ACCOUNT_NOT_ACTIVE");

			throw new BadCredentialsException("Invalid authentication credentials");
		}

		if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {

			auditLogService.logDenied(null, null, "USER", userId, "PASSWORD_CHANGE", "INVALID_CURRENT_PASSWORD");

			throw new BadCredentialsException("Current password is incorrect");
		}

		validateNewPassword(request.getNewPassword());

		if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {

			throw new IllegalArgumentException("New password must differ from the current password");
		}

		user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));

		userDao.saveAndFlush(user);

		invalidateAuthentication(userId);

		auditLogService.logSuccess(userId, null, "USER", userId, "PASSWORD_CHANGE", null);
	}
}