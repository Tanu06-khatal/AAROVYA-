package com.aarovya.security;

import static org.junit.jupiter.api.Assertions.*;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import com.aarovya.entities.User;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

class JwtServiceTest {

	private JwtService jwtService;

	private static final String SECRET = Base64.getEncoder()
			.encodeToString("01234567890123456789012345678901".getBytes(StandardCharsets.UTF_8));

	private static final Long USER_ID = 1L;

	private static final Long SESSION_ID = 10L;

	private static final String EMAIL = "test@gmail.com";

	@BeforeEach
	void setUp() {

		jwtService = new JwtService();

		ReflectionTestUtils.setField(jwtService, "secretKey", SECRET);

		ReflectionTestUtils.setField(jwtService, "jwtExpiration", 900000L);
	}

	private User createUser(Long userId, String email, String status) {

		User user = new User();

		user.setUserId(userId);
		user.setEmail(email);
		user.setStatus(status);

		return user;
	}

	@Test
	void generateAndValidateTokenSuccessfully() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		String token = jwtService.generateToken(user, SESSION_ID);

		assertNotNull(token);
		assertFalse(token.isBlank());
		assertTrue(jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void extractUsernameFromTokenSuccessfully() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		String token = jwtService.generateToken(user, SESSION_ID);

		assertEquals(EMAIL, jwtService.extractUsername(token));
	}

	@Test
	void extractUserIdFromTokenSuccessfully() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		String token = jwtService.generateToken(user, SESSION_ID);

		assertEquals(USER_ID, jwtService.extractUserId(token));
	}

	@Test
	void extractSessionIdFromTokenSuccessfully() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		String token = jwtService.generateToken(user, SESSION_ID);

		assertEquals(SESSION_ID, jwtService.extractSessionId(token));
	}

	@Test
	void extractTokenTypeSuccessfully() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		String token = jwtService.generateToken(user, SESSION_ID);

		assertEquals("ACCESS", jwtService.extractTokenType(token));
	}

	@Test
	void extractExpirationSuccessfully() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		String token = jwtService.generateToken(user, SESSION_ID);

		Date expiration = jwtService.extractExpiration(token);

		assertNotNull(expiration);
		assertTrue(expiration.after(new Date()));
	}

	@Test
	void rejectTokenForDifferentUsername() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		User differentUser = createUser(USER_ID, "other@gmail.com", "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(differentUser);

		String token = jwtService.generateToken(user, SESSION_ID);

		assertFalse(jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void rejectTokenForDifferentUserId() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		User differentUser = createUser(99L, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(differentUser);

		String token = jwtService.generateToken(user, SESSION_ID);

		assertFalse(jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void rejectTokenForInactiveUser() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		String token = jwtService.generateToken(user, SESSION_ID);

		user.setStatus("INACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		assertFalse(jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void rejectTokenWithInvalidSessionId() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		String token = jwtService.generateToken(user, 0L);

		assertFalse(jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void rejectTokenWithoutSessionId() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		String token = jwtService.generateToken(user, null);

		assertFalse(jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void rejectTokenWithIncorrectTokenType() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		var signingKey = Keys.hmacShaKeyFor(Base64.getDecoder().decode(SECRET));

		String token = Jwts.builder().id("test-token-id").subject(EMAIL).claim("userId", USER_ID)
				.claim("sessionId", SESSION_ID).claim("tokenType", "REFRESH").issuedAt(new Date())
				.expiration(new Date(System.currentTimeMillis() + 900000L)).signWith(signingKey).compact();

		assertFalse(jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void rejectInvalidToken() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		assertThrows(JwtException.class, () -> jwtService.isTokenValid("invalid.token.value", userDetails));
	}

	@Test
	void rejectExpiredToken() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		var signingKey = Keys.hmacShaKeyFor(Base64.getDecoder().decode(SECRET));

		String expiredToken = Jwts.builder().id("expired-token-id").subject(EMAIL).claim("userId", USER_ID)
				.claim("sessionId", SESSION_ID).claim("tokenType", "ACCESS")
				.issuedAt(new Date(System.currentTimeMillis() - 10000L))
				.expiration(new Date(System.currentTimeMillis() - 5000L)).signWith(signingKey).compact();

		assertThrows(ExpiredJwtException.class, () -> jwtService.isTokenValid(expiredToken, userDetails));
	}

	@Test
	void rejectTokenSignedWithDifferentKey() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		var differentSigningKey = Keys
				.hmacShaKeyFor("abcdefghijklmnopqrstuvwxyz123456".getBytes(StandardCharsets.UTF_8));

		String token = Jwts.builder().id("different-signature-token").subject(EMAIL).claim("userId", USER_ID)
				.claim("sessionId", SESSION_ID).claim("tokenType", "ACCESS").issuedAt(new Date())
				.expiration(new Date(System.currentTimeMillis() + 900000L)).signWith(differentSigningKey).compact();

		assertThrows(JwtException.class, () -> jwtService.isTokenValid(token, userDetails));
	}

	@Test
	void generateUniqueTokensForSameUserAndSession() {

		User user = createUser(USER_ID, EMAIL, "ACTIVE");

		String firstToken = jwtService.generateToken(user, SESSION_ID);

		String secondToken = jwtService.generateToken(user, SESSION_ID);

		assertNotEquals(firstToken, secondToken);
	}
}
