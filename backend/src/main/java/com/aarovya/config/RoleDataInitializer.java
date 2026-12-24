package com.aarovya.config;

import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import com.aarovya.dao.RoleDao;
import com.aarovya.dao.UserDao;
import com.aarovya.entities.Role;
import com.aarovya.entities.User;
import com.aarovya.services.EmailVerificationService;

@Configuration
public class RoleDataInitializer {

	private static final Logger logger = LoggerFactory.getLogger(RoleDataInitializer.class);

	@Bean
	public CommandLineRunner initializeRolesAndAdmin(RoleDao roleDao, UserDao userDao, PasswordEncoder passwordEncoder,
			Environment environment, PlatformTransactionManager transactionManager,
			EmailVerificationService emailVerificationService) {

		TransactionTemplate transactionTemplate = new TransactionTemplate(transactionManager);

		return args -> transactionTemplate.executeWithoutResult(status -> {

			// Create default roles

			List<String> defaultRoles = List.of("PATIENT", "DOCTOR", "LABORATORY", "ADMIN");

			for (String roleName : defaultRoles) {

				Optional<Role> optionalRole = roleDao.findByRoleName(roleName);

				if (!optionalRole.isPresent()) {

					Role newRole = new Role();

					newRole.setRoleName(roleName);

					newRole.setDescription(getRoleDescription(roleName));

					roleDao.save(newRole);

					logger.info("Default role created: {}", roleName);

				} else {

					Role existingRole = optionalRole.get();

					if (isBlank(existingRole.getDescription())) {

						existingRole.setDescription(getRoleDescription(roleName));

						roleDao.save(existingRole);
					}
				}
			}

			// Read initial ADMIN details

			String adminName = environment.getProperty("AAROVYA_ADMIN_FULL_NAME");

			String adminEmail = environment.getProperty("AAROVYA_ADMIN_EMAIL");

			String adminMobile = environment.getProperty("AAROVYA_ADMIN_MOBILE");

			String adminPassword = environment.getProperty("AAROVYA_ADMIN_PASSWORD");

			boolean allMissing = isBlank(adminName) && isBlank(adminEmail) && isBlank(adminMobile)
					&& isBlank(adminPassword);

			if (allMissing) {

				logger.warn("Initial ADMIN not created. " + "ADMIN environment variables " + "are not configured.");

				return;
			}

			boolean anyMissing = isBlank(adminName) || isBlank(adminEmail) || isBlank(adminMobile)
					|| isBlank(adminPassword);

			if (anyMissing) {

				throw new IllegalStateException(
						"All four AAROVYA_ADMIN environment " + "variables must be configured.");
			}

			adminName = adminName.trim();

			adminEmail = adminEmail.trim().toLowerCase(Locale.ROOT);

			adminMobile = adminMobile.trim();

			// Check if ADMIN already exists

			Optional<User> existingAdmin = userDao.findByEmail(adminEmail);

			if (existingAdmin.isPresent()) {

				User admin = existingAdmin.get();

				boolean alreadyAdmin = false;

				for (Role role : admin.getRoles()) {

					if ("ADMIN".equals(role.getRoleName())) {

						alreadyAdmin = true;
						break;
					}
				}

				if (!alreadyAdmin) {

					throw new IllegalStateException(
							"Configured ADMIN email already " + "belongs to a non-ADMIN account.");
				}

				logger.info("Initial ADMIN account already exists.");

				if ("ACTIVE".equals(admin.getStatus())
						&& !emailVerificationService.isEmailVerified(admin.getUserId())) {

					emailVerificationService.createVerificationToken(admin);
				}

				return;
			}

			// Validate initial ADMIN details

			if (adminName.length() > 150) {

				throw new IllegalStateException("ADMIN name must not exceed 150 characters.");
			}

			if (adminEmail.length() > 255 || !adminEmail.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

				throw new IllegalStateException("Invalid ADMIN email address.");
			}

			if (!adminMobile.matches("^\\+?[0-9]{10,19}$")) {

				throw new IllegalStateException("Invalid ADMIN phone number.");
			}

			if (adminPassword.length() < 12 || adminPassword.getBytes(StandardCharsets.UTF_8).length > 72) {

				throw new IllegalStateException(
						"ADMIN password must contain at least " + "12 characters and must not exceed 72 bytes.");
			}

			if (userDao.existsByPhoneNumber(adminMobile)) {

				throw new IllegalStateException("Configured ADMIN phone number " + "already exists.");
			}

			// Find ADMIN role

			Role adminRole = roleDao.findByRoleName("ADMIN")
					.orElseThrow(() -> new IllegalStateException("ADMIN role was not initialized."));

			// Create initial ADMIN account

			User admin = new User();

			admin.setFullName(adminName);

			admin.setEmail(adminEmail);

			admin.setPhoneNumber(adminMobile);

			admin.setPasswordHash(passwordEncoder.encode(adminPassword));

			admin.setRoles(new HashSet<>(Set.of(adminRole)));

			admin.setStatus("ACTIVE");

			User savedAdmin = userDao.saveAndFlush(admin);

			// Send email verification

			emailVerificationService.createVerificationToken(savedAdmin);

			logger.info("Initial ADMIN account created successfully. " + "Email verification is required.");
		});
	}

	private static String getRoleDescription(String roleName) {

		switch (roleName) {

		case "PATIENT":
			return "Patient account for managing personal " + "health information.";

		case "DOCTOR":
			return "Medical professional account.";

		case "LABORATORY":
			return "Laboratory professional account.";

		case "ADMIN":
			return "Administrator account for authorized " + "system management.";

		default:
			throw new IllegalArgumentException("Unsupported role name.");
		}
	}

	private static boolean isBlank(String value) {

		return value == null || value.isBlank();
	}
}