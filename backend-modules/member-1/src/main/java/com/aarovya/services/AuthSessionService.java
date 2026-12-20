package com.aarovya.services;

import com.aarovya.dto.AuthResponse;
import com.aarovya.entities.User;

public interface AuthSessionService {

	AuthResponse createSession(User user);

	AuthResponse refreshSession(String refreshToken);

	void revokeSession(String refreshToken);

	void revokeAllSessions(Long userId);
}