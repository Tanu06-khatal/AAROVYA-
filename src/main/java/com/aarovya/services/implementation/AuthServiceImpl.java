
package com.aarovya.services.implementation;

import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.RoleDao;
import com.aarovya.dao.UserDao;
import com.aarovya.entities.Role;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.security.JwtService;
import com.aarovya.services.AuthService;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthServiceImpl.class);

    private static final Set<String> PUBLIC_ROLES = Set.of("PATIENT", "DOCTOR", "LABORATORY");

    private final UserDao userDao;
    private final RoleDao roleDao;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthServiceImpl(UserDao userDao, RoleDao roleDao, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userDao = userDao;
        this.roleDao = roleDao;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Register user
    @Override
    public Map<String, Object> registerUser(User request, String roleName) {

        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);

        logger.info("Registering user: {}", normalizedEmail);

        if (userDao.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException( "Email is already registered");
        }

        if (roleName == null || roleName.isBlank()) {
            throw new IllegalArgumentException("Role name is required");
        }

        String roleToAssign = roleName.trim().toUpperCase(Locale.ROOT);

        if (!PUBLIC_ROLES.contains(roleToAssign)) {
            throw new IllegalArgumentException("Invalid role for public registration. " + "Allowed roles: PATIENT, DOCTOR, LABORATORY");
        }

        Optional<Role> optionalRole = roleDao.findByRoleName(roleToAssign);

        Role assignedRole;

        if (optionalRole.isPresent()) {
            assignedRole = optionalRole.get();
        } else {
            throw new IllegalArgumentException("Role not found: " + roleToAssign);
        }

        String mobileNumber = request.getMobileNumber();

        if (mobileNumber != null) {
            mobileNumber = mobileNumber.trim();
        }

        if (mobileNumber != null && !mobileNumber.isBlank()
                && userDao.existsByMobileNumber(mobileNumber)) {

            throw new DuplicateResourceException("Mobile number is already registered");
        }

        // Create a new User entity using only permitted fields
        User newUser = new User();

        newUser.setFullName(request.getFullName());
        newUser.setEmail(normalizedEmail);
        newUser.setMobileNumber(mobileNumber);

        newUser.setPassword(
                passwordEncoder.encode(request.getPassword()));

        // Assign role from database, not from incoming entity
        newUser.setRoles(new HashSet<>(Set.of(assignedRole)));

        User savedUser = userDao.save(newUser);

        logger.info("User registered successfully. ID: {}",
                savedUser.getUserId());

        String jwtToken = jwtService.generateToken(savedUser);

        return Map.of(
                "token", jwtToken,
                "userId", savedUser.getUserId(),
                "fullName", savedUser.getFullName(),
                "email", savedUser.getEmail()
        );
    }

    // Login user
    @Override
    public Map<String, Object> loginUser(User request) {

        String normalizedEmail =
                request.getEmail().trim().toLowerCase(Locale.ROOT);

        logger.info("Login attempt: {}", normalizedEmail);

        Optional<User> optionalUser =
                userDao.findByEmail(normalizedEmail);

        User existingUser;

        if (optionalUser.isPresent()) {
            existingUser = optionalUser.get();
        } else {
            throw new IllegalArgumentException(
                    "Invalid email or password");
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                existingUser.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password");
        }

        if (!existingUser.isEnabled()) {
            throw new IllegalArgumentException(
                    "User account is disabled");
        }

        String jwtToken = jwtService.generateToken(existingUser);

        logger.info("User logged in successfully. ID: {}",
                existingUser.getUserId());

        return Map.of(
                "token", jwtToken,
                "userId", existingUser.getUserId(),
                "fullName", existingUser.getFullName(),
                "email", existingUser.getEmail()
        );
    }
}
