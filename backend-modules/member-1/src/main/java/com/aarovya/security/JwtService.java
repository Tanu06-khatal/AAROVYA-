package com.aarovya.security;

import java.util.Date;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.aarovya.entities.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

	@Value("${jwt.secret}")
	private String secretKey;

	@Value("${jwt.expiration}")
	private long jwtExpiration;

	private SecretKey getSigningKey() {

		byte[] keyBytes = Decoders.BASE64.decode(secretKey);

		return Keys.hmacShaKeyFor(keyBytes);
	}

	public String generateToken(User user, Long sessionId) {

		Date issuedAt = new Date();

		Date expiration = new Date(issuedAt.getTime() + jwtExpiration);

		return Jwts.builder().id(UUID.randomUUID().toString()).subject(user.getEmail())
				.claim("userId", user.getUserId()).claim("sessionId", sessionId).claim("tokenType", "ACCESS")
				.issuedAt(issuedAt).expiration(expiration).signWith(getSigningKey()).compact();
	}

	private Claims extractAllClaims(String token) {

		return Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token).getPayload();
	}

	public String extractUsername(String token) {

		return extractAllClaims(token).getSubject();
	}

	public Long extractUserId(String token) {

		return extractAllClaims(token).get("userId", Long.class);
	}

	public Long extractSessionId(String token) {

		return extractAllClaims(token).get("sessionId", Long.class);
	}

	public Date extractExpiration(String token) {

		return extractAllClaims(token).getExpiration();
	}

	public String extractTokenType(String token) {

		return extractAllClaims(token).get("tokenType", String.class);
	}

	private boolean isTokenExpired(String token) {

		Date expiration = extractExpiration(token);

		return expiration == null || !expiration.after(new Date());
	}

	public boolean isTokenValid(String token, UserDetails userDetails) {

		Claims claims = extractAllClaims(token);

		String username = claims.getSubject();

		Long userId = claims.get("userId", Long.class);

		Long sessionId = claims.get("sessionId", Long.class);

		String tokenType = claims.get("tokenType", String.class);

		if (!(userDetails instanceof CustomUserDetails)) {

			return false;
		}

		CustomUserDetails customUserDetails = (CustomUserDetails) userDetails;

		return username != null && username.equals(userDetails.getUsername()) && userId != null
				&& userId.equals(customUserDetails.getUserId()) && sessionId != null && sessionId > 0
				&& "ACCESS".equals(tokenType) && claims.getId() != null && claims.getIssuedAt() != null
				&& !claims.getIssuedAt().after(new Date()) && !isTokenExpired(token) && userDetails.isEnabled()
				&& userDetails.isAccountNonLocked() && userDetails.isAccountNonExpired()
				&& userDetails.isCredentialsNonExpired();
	}
}