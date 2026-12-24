package com.aarovya.services;

import com.aarovya.dto.AuthResponse;
import com.aarovya.dto.MfaSetupRequest;
import com.aarovya.dto.MfaSetupResponse;
import com.aarovya.dto.MfaVerifyRequest;
import com.aarovya.entities.User;

public interface MfaService {

	boolean isMfaRequired(User user);

	boolean isMfaRequiredForUser(Long userId);

	MfaSetupResponse setupMfa(Long userId, MfaSetupRequest request);

	MfaSetupResponse createLoginChallenge(User user);

	void verifySetup(Long userId, MfaVerifyRequest request);

	AuthResponse verifyLogin(MfaVerifyRequest request);
}