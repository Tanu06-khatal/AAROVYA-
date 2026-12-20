package com.aarovya.services;

import com.aarovya.dto.VerifyEmailRequest;
import com.aarovya.entities.User;

public interface EmailVerificationService {

	void createVerificationToken(User user);

	void verifyEmail(VerifyEmailRequest request);

	boolean isEmailVerified(Long userId);
}