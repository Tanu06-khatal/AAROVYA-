package com.aarovya.services;

import java.time.OffsetDateTime;
import com.aarovya.dto.AuthResponse;
import com.aarovya.entities.User;

public interface AuthSessionService {

	AuthResponse createSession(User user);
	AuthResponse createSession(User user, OffsetDateTime mfaVerifiedAt);

	AuthResponse refreshSession(String refreshToken);

	void revokeSession(String refreshToken);

	void revokeAllSessions(Long userId);
}