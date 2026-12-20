package com.aarovya.services.implementation;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.aarovya.services.EmailService;

@Service
public class EmailServiceImpl implements EmailService {

	private static final Logger logger = LoggerFactory.getLogger(EmailServiceImpl.class);

	private final JavaMailSender mailSender;

	@Value("${app.mail.from}")
	private String fromEmail;

	@Value("${app.frontend.url:http://localhost:5173}")
	private String frontendUrl;

	public EmailServiceImpl(JavaMailSender mailSender) {

		this.mailSender = mailSender;
	}

	private void sendEmail(String email, String subject, String body) {

		SimpleMailMessage message = new SimpleMailMessage();

		message.setFrom(fromEmail);
		message.setTo(email);
		message.setSubject(subject);
		message.setText(body);

		try {

			mailSender.send(message);

			logger.info("Authentication email sent successfully");

		} catch (MailException exception) {

			logger.error("Authentication email delivery failed. Error: {}", exception.getClass().getSimpleName());
		}
	}

	@Override
	public void sendPasswordResetEmail(String email, String token) {

		String resetLink = frontendUrl + "/reset-password?token=" + token;

		String subject = "AAROVYA - Password Reset";

		String body = "Hello,\n\n" + "A password reset was requested for your " + "AAROVYA account.\n\n"
				+ "Use the following link to reset your password:\n" + resetLink + "\n\n"
				+ "This link is valid for a limited time.\n\n" + "If you did not request a password reset, "
				+ "you can ignore this email.\n\n" + "Regards,\n" + "AAROVYA Team";

		sendEmail(email, subject, body);
	}

	@Override
	public void sendVerificationEmail(String email, String token) {

		String verificationLink = frontendUrl + "/verify-email?token=" + token;

		String subject = "AAROVYA - Email Verification";

		String body = "Hello,\n\n" + "Thank you for registering with AAROVYA.\n\n"
				+ "Please verify your email address using " + "the following link:\n" + verificationLink + "\n\n"
				+ "This link is valid for a limited time.\n\n" + "If you did not register with AAROVYA, "
				+ "you can ignore this email.\n\n" + "Regards,\n" + "AAROVYA Team";

		sendEmail(email, subject, body);
	}

	@Override
	public void sendOtpEmail(String email, String otp) {

		String subject = "AAROVYA - Authentication OTP";

		String body = "Hello,\n\n" + "Your AAROVYA verification code is: " + otp + "\n\n"
				+ "This code is valid for a limited time.\n" + "Do not share this code with anyone.\n\n"
				+ "If you did not request this code, " + "you can ignore this email.\n\n" + "Regards,\n"
				+ "AAROVYA Team";

		sendEmail(email, subject, body);
	}
}