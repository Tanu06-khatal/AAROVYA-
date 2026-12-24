package com.aarovya.services;

import com.aarovya.dto.ForgotPasswordRequest;
import com.aarovya.dto.ResetPasswordRequest;
import com.aarovya.dto.ChangePasswordRequest;

public interface PasswordService {

	void forgotPassword(ForgotPasswordRequest request);

	void resetPassword(ResetPasswordRequest request);

	void changePassword(Long userId, ChangePasswordRequest request);
}