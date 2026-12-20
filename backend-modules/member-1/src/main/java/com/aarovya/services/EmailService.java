package com.aarovya.services;

public interface EmailService {

	void sendPasswordResetEmail(String email, String token);

	void sendVerificationEmail(String email, String token);

	void sendOtpEmail(String email, String otp);
}