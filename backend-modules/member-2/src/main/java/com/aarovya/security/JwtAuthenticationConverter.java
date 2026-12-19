
package com.aarovya.security;

import java.util.Collection;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

import org.springframework.context.annotation.Profile;

import org.springframework.core.convert.converter.Converter;

import org.springframework.security.authentication
        .AbstractAuthenticationToken;

import org.springframework.security.authentication
        .UsernamePasswordAuthenticationToken;

import org.springframework.security.core.authority
        .SimpleGrantedAuthority;

import org.springframework.security.oauth2.core
        .OAuth2AuthenticationException;

import org.springframework.security.oauth2.core
        .OAuth2Error;

import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.stereotype.Component;

import com.aarovya.integration.DevIdentityGateway;


@Component
@Profile("(dev | test) & !prod & !production")
public class JwtAuthenticationConverter
        implements Converter<Jwt, AbstractAuthenticationToken> {


    // ==========================================
    // 1. DEPENDENCY INJECTION
    // ==========================================

    private final DevIdentityGateway identityGateway;


    public JwtAuthenticationConverter(
            DevIdentityGateway identityGateway) {

        this.identityGateway = identityGateway;
    }


    // ==========================================
    // 2. CONVERT VALIDATED JWT
    // ==========================================

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {

        if (jwt == null) {

            throw invalidToken();
        }

        validateTokenType(jwt);

        Long userId = extractUserId(jwt);

        Set<UserRole> tokenRoles = extractRoles(jwt);

        validateIdentity(userId, tokenRoles);

        AuthenticatedUser authenticatedUser =
                new AuthenticatedUser(
                        userId,
                        tokenRoles);

        List<SimpleGrantedAuthority> authorities =
                tokenRoles.stream()
                        .map(role ->
                                new SimpleGrantedAuthority(
                                        "ROLE_" + role.name()))
                        .toList();

        return UsernamePasswordAuthenticationToken
                .authenticated(
                        authenticatedUser,
                        null,
                        authorities);
    }


    // ==========================================
    // 3. VALIDATE TOKEN TYPE
    // ==========================================

    private void validateTokenType(Jwt jwt) {

        Object tokenType =
                jwt.getClaims().get("tokenType");

        if (!"access".equals(tokenType)) {

            throw invalidToken();
        }
    }


    // ==========================================
    // 4. EXTRACT USER ID
    // ==========================================

    private Long extractUserId(Jwt jwt) {

        Object rawUserId =
                jwt.getClaims().get("userId");

        if (!(rawUserId instanceof Number)
                && !(rawUserId instanceof String)) {

            throw invalidToken();
        }

        try {

            String value = rawUserId.toString();

            if (!value.matches("[1-9][0-9]*")) {

                throw invalidToken();
            }

            Long userId = Long.valueOf(value);

            if (userId <= 0) {

                throw invalidToken();
            }

            if (!userId.toString()
                    .equals(jwt.getSubject())) {

                throw invalidToken();
            }

            return userId;

        } catch (NumberFormatException exception) {

            throw invalidToken();
        }
    }


    // ==========================================
    // 5. EXTRACT TOKEN ROLES
    // ==========================================

    private Set<UserRole> extractRoles(Jwt jwt) {

        Object rawRoles =
                jwt.getClaims().get("roles");

        if (!(rawRoles instanceof Collection<?> roles)
                || roles.isEmpty()) {

            throw invalidToken();
        }

        Set<UserRole> validRoles =
                EnumSet.noneOf(UserRole.class);

        for (Object rawRole : roles) {

            if (!(rawRole instanceof String roleName)
                    || roleName.isBlank()) {

                throw invalidToken();
            }

            try {

                UserRole role =
                        UserRole.valueOf(roleName);

                validRoles.add(role);

            } catch (IllegalArgumentException exception) {

                throw invalidToken();
            }
        }

        if (validRoles.isEmpty()) {

            throw invalidToken();
        }

        return Set.copyOf(validRoles);
    }


    // ==========================================
    // 6. VALIDATE TRUSTED DEVELOPMENT IDENTITY
    // ==========================================

    private void validateIdentity(
            Long userId,
            Set<UserRole> tokenRoles) {

        if (!identityGateway.userExists(userId)) {

            throw invalidToken();
        }

        if (!identityGateway.isUserActive(userId)) {

            throw invalidToken();
        }

        UserRole trustedRole =
                identityGateway.findUserRole(userId)
                        .orElseThrow(this::invalidToken);

        if (!tokenRoles.equals(Set.of(trustedRole))) {

            throw invalidToken();
        }
    }


    // ==========================================
    // 7. INVALID TOKEN EXCEPTION
    // ==========================================

    private OAuth2AuthenticationException invalidToken() {

        OAuth2Error error =
                new OAuth2Error(
                        "invalid_token",
                        "Invalid access token",
                        null);

        return new OAuth2AuthenticationException(error);
    }

}
