package com.aarovya.services.implementation;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.aarovya.dao.AuthFactorDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.VerifyEmailRequest;
import com.aarovya.entities.AuthFactor;
import com.aarovya.entities.User;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.EmailService;
import com.aarovya.services.EmailVerificationService;

@Service
@Transactional
public class EmailVerificationServiceImpl implements EmailVerificationService {

	private static final String EMAIL_VERIFICATION = "EMAIL_VERIFICATION";

	private final AuthFactorDao authFactorDao;
	private final UserDao userDao;
	private final EmailService emailService;
	private final AuditLogService auditLogService;

	private final SecureRandom secureRandom = new SecureRandom();

	@Value("${app.email-verification.expiration-minutes:30}")
	private long verificationExpirationMinutes;

	public EmailVerificationServiceImpl(AuthFactorDao authFactorDao, UserDao userDao, EmailService emailService,
			AuditLogService auditLogService) {

		this.authFactorDao = authFactorDao;
		this.userDao = userDao;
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

	private void invalidatePreviousTokens(Long userId) {

		List<AuthFactor> factors = authFactorDao.findByUser_UserIdAndFactorTypeAndStatus(userId, EMAIL_VERIFICATION,
				"PENDING");

		for (AuthFactor factor : factors) {

			factor.setStatus("REVOKED");
			factor.setChallengeHash(null);
		}

		authFactorDao.saveAllAndFlush(factors);
	}

	private void sendVerificationEmailAfterCommit(String email, String token) {

		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {

			@Override
			public void afterCommit() {

				emailService.sendVerificationEmail(email, token);
			}
		});
	}

	@Override
	public void createVerificationToken(User user) {

		User activeUser = userDao.findByUserIdForUpdate(user.getUserId())
				.orElseThrow(() -> new IllegalArgumentException("User not found"));

		if (!"ACTIVE".equals(activeUser.getStatus())) {

			throw new IllegalArgumentException("User account is not active");
		}

		if (isEmailVerified(activeUser.getUserId())) {

			return;
		}

		invalidatePreviousTokens(activeUser.getUserId());

		String token = generateToken();

		AuthFactor factor = new AuthFactor();

		factor.setUser(activeUser);
		factor.setFactorType(EMAIL_VERIFICATION);
		factor.setChallengeHash(hashToken(token));
		factor.setExpiresAt(OffsetDateTime.now().plusMinutes(verificationExpirationMinutes));
		factor.setStatus("PENDING");
		factor.setFailedAttempts(0);

		AuthFactor savedFactor = authFactorDao.saveAndFlush(factor);

		auditLogService.logSuccess(activeUser.getUserId(), null, "AUTH_FACTOR", savedFactor.getFactorId(),
				"EMAIL_VERIFICATION_REQUEST", null);

		sendVerificationEmailAfterCommit(activeUser.getEmail(), token);
	}

	@Override
	public void verifyEmail(VerifyEmailRequest request) {

		if (request == null) {

			throw new IllegalArgumentException("Invalid or expired verification token");
		}

		String token = request.getToken();

		if (token == null || token.isBlank() || token.length() > 512) {

			throw new IllegalArgumentException("Invalid or expired verification token");
		}

		String tokenHash = hashToken(token);

		Optional<Long> optionalUserId = authFactorDao.findUserIdByChallengeHash(tokenHash, EMAIL_VERIFICATION);

		if (!optionalUserId.isPresent()) {

			auditLogService.logDenied(null, null, "AUTH_FACTOR", null, "EMAIL_VERIFICATION",
					"INVALID_VERIFICATION_TOKEN");

			throw new IllegalArgumentException("Invalid or expired verification token");
		}

		User user = userDao.findByUserIdForUpdate(optionalUserId.get())
				.orElseThrow(() -> new IllegalArgumentException("Invalid verification token"));

		Optional<AuthFactor> optionalFactor = authFactorDao.findByChallengeHashForUpdate(tokenHash, EMAIL_VERIFICATION);

		if (!optionalFactor.isPresent()) {

			throw new IllegalArgumentException("Invalid or expired verification token");
		}

		AuthFactor factor = optionalFactor.get();

		OffsetDateTime now = OffsetDateTime.now();

		if (!user.getUserId().equals(factor.getUser().getUserId()) || !"ACTIVE".equals(user.getStatus())
				|| !"PENDING".equals(factor.getStatus()) || factor.getExpiresAt() == null
				|| !factor.getExpiresAt().isAfter(now)) {

			auditLogService.logDenied(null, null, "AUTH_FACTOR", factor.getFactorId(), "EMAIL_VERIFICATION",
					"INVALID_VERIFICATION_TOKEN");

			throw new IllegalArgumentException("Invalid or expired verification token");
		}

		factor.setStatus("VERIFIED");
		factor.setVerifiedAt(now);
		factor.setChallengeHash(null);

		authFactorDao.saveAndFlush(factor);

		invalidatePreviousTokens(user.getUserId());

		auditLogService.logSuccess(user.getUserId(), null, "AUTH_FACTOR", factor.getFactorId(), "EMAIL_VERIFIED", null);
	}

	@Override
	@Transactional(readOnly = true)
	public boolean isEmailVerified(Long userId) {

		return authFactorDao.existsByUser_UserIdAndFactorTypeAndStatus(userId, EMAIL_VERIFICATION, "VERIFIED");
	}
}