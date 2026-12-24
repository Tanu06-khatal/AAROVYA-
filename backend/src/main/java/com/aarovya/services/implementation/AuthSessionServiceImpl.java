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
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.AuthSessionDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.AuthResponse;
import com.aarovya.entities.AuthSession;
import com.aarovya.entities.User;
import com.aarovya.security.JwtService;
import com.aarovya.services.AuthSessionService;
import com.aarovya.services.EmailVerificationService;

@Service
@Transactional
public class AuthSessionServiceImpl implements AuthSessionService {

	private final AuthSessionDao authSessionDao;
	private final UserDao userDao;
	private final JwtService jwtService;
	private final EmailVerificationService emailVerificationService;

	private final SecureRandom secureRandom = new SecureRandom();

	@Value("${jwt.refresh-expiration-days:7}")
	private long refreshExpirationDays;

	public AuthSessionServiceImpl(AuthSessionDao authSessionDao, UserDao userDao, JwtService jwtService,
			EmailVerificationService emailVerificationService) {

		this.authSessionDao = authSessionDao;
		this.userDao = userDao;
		this.jwtService = jwtService;
		this.emailVerificationService = emailVerificationService;
	}

	private String generateRefreshToken() {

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

	private User findUserForUpdate(Long userId) {

		return userDao.findByUserIdForUpdate(userId)
				.orElseThrow(() -> new BadCredentialsException("Invalid user account"));
	}

	private AuthSession findSessionForUpdate(String refreshToken) {

		if (refreshToken == null || refreshToken.isBlank()) {

			throw new BadCredentialsException("Invalid refresh token");
		}

		String tokenHash = hashToken(refreshToken);

		Optional<AuthSession> existingSession = authSessionDao.findByTokenHash(tokenHash);

		if (!existingSession.isPresent()) {

			throw new BadCredentialsException("Invalid refresh token");
		}

		Long userId = existingSession.get().getUser().getUserId();

		findUserForUpdate(userId);

		return authSessionDao.findByTokenHashForUpdate(tokenHash)
				.orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));
	}

	private void validateUser(User user) {

		if (!"ACTIVE".equals(user.getStatus())) {

			throw new BadCredentialsException("User account is not active");
		}

		if (!emailVerificationService.isEmailVerified(user.getUserId())) {

			throw new BadCredentialsException("Email verification is required");
		}
	}

	@Override
	public AuthResponse createSession(User user) {
        return createSession(user, null);
    }

    @Override
    public AuthResponse createSession(User user, OffsetDateTime mfaVerifiedAt) {

		User activeUser = findUserForUpdate(user.getUserId());

		validateUser(activeUser);

		String refreshToken = generateRefreshToken();

		AuthSession session = new AuthSession();

		session.setUser(activeUser);
        session.setMfaVerifiedAt(mfaVerifiedAt);

		session.setTokenHash(hashToken(refreshToken));

		session.setExpiresAt(OffsetDateTime.now().plusDays(refreshExpirationDays));

		AuthSession savedSession = authSessionDao.saveAndFlush(session);

		String accessToken = jwtService.generateToken(activeUser, savedSession.getSessionId());

		return new AuthResponse(accessToken, refreshToken, activeUser.getUserId(), activeUser.getFullName(),
				activeUser.getEmail());
	}

	@Override
	public AuthResponse refreshSession(String refreshToken) {

		AuthSession session = findSessionForUpdate(refreshToken);

		OffsetDateTime now = OffsetDateTime.now();

		if (session.getRevokedAt() != null) {

			throw new BadCredentialsException("Invalid refresh token");
		}

		if (!session.getExpiresAt().isAfter(now)) {

			throw new BadCredentialsException("Refresh token has expired");
		}

		User user = session.getUser();

		validateUser(user);

		session.setRevokedAt(now);

		authSessionDao.saveAndFlush(session);

		return createSession(user, session.getMfaVerifiedAt());
	}

	@Override
	public void revokeSession(String refreshToken) {

		AuthSession session = findSessionForUpdate(refreshToken);

		if (session.getRevokedAt() != null) {

			return;
		}

		session.setRevokedAt(OffsetDateTime.now());

		authSessionDao.saveAndFlush(session);
	}

	@Override
	public void revokeAllSessions(Long userId) {

		findUserForUpdate(userId);

		List<AuthSession> sessions = authSessionDao.findByUser_UserIdAndRevokedAtIsNull(userId);

		OffsetDateTime now = OffsetDateTime.now();

		for (AuthSession session : sessions) {

			session.setRevokedAt(now);
		}

		authSessionDao.saveAllAndFlush(sessions);
	}
}