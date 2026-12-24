package com.aarovya.services;

import com.aarovya.dto.AuthResponse;
import com.aarovya.dto.LoginRequest;
import com.aarovya.dto.RefreshTokenRequest;
import com.aarovya.dto.RegisterRequest;
import com.aarovya.dto.RegisterResponse;

public interface AuthService {

	RegisterResponse register(RegisterRequest request);

	AuthResponse login(LoginRequest request);

	AuthResponse refresh(RefreshTokenRequest request);

	void logout(RefreshTokenRequest request);
}