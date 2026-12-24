
package com.aarovya.security;

import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.UnauthorizedException;

@Service
public class CurrentUserService {

    private final com.aarovya.dao.PatientRelationshipDao relationships;

    public CurrentUserService(com.aarovya.dao.PatientRelationshipDao relationships) {
        this.relationships = relationships;
    }


    public AuthenticatedUser getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication
                    instanceof AnonymousAuthenticationToken) {

            throw new UnauthorizedException(
                    "Authentication is required");
        }

        Object principal =
                authentication.getPrincipal();

        if (principal instanceof CustomUserDetails details) {
            Set<UserRole> roles = details.getAuthorities().stream()
                    .map(authority -> authority.getAuthority().substring("ROLE_".length()))
                    .filter(name -> java.util.Arrays.stream(UserRole.values()).anyMatch(role -> role.name().equals(name)))
                    .map(UserRole::valueOf).collect(Collectors.toSet());
            if (relationships.existsByGuardian_UserIdAndStatusAndVerifiedByIsNotNullAndVerifiedAtIsNotNull(
                    details.getUserId(), "VERIFIED")) {
                roles.add(UserRole.GUARDIAN);
            }
            if (!roles.isEmpty()) {
                return new AuthenticatedUser(details.getUserId(), roles);
            }
        }
        if (!(principal instanceof AuthenticatedUser user)) {

            throw new UnauthorizedException(
                    "Valid authenticated identity is required");
        }

        return user;
    }


    public Long getCurrentUserId() {

        return getCurrentUser().getUserId();
    }


    public Set<UserRole> getCurrentUserRoles() {

        return getCurrentUser().getRoles();
    }


    public boolean isAuthenticated() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        return authentication != null
                && authentication.isAuthenticated()
                && !(authentication
                    instanceof AnonymousAuthenticationToken)
                && (authentication.getPrincipal() instanceof AuthenticatedUser
                    || authentication.getPrincipal() instanceof CustomUserDetails);
    }


    public boolean hasRole(UserRole role) {

        return getCurrentUser().hasRole(role);
    }


    public boolean hasAnyRole(
            UserRole... allowedRoles) {

        return getCurrentUser()
                .hasAnyRole(allowedRoles);
    }


    public void requireRole(UserRole role) {

        if (!hasRole(role)) {

            throw new ForbiddenException(
                    "Required role is not available");
        }
    }


    public void requireAnyRole(
            UserRole... allowedRoles) {

        if (!hasAnyRole(allowedRoles)) {

            throw new ForbiddenException(
                    "Access denied");
        }
    }


    public boolean isCurrentUser(Long userId) {

        Long currentUserId = getCurrentUserId();

        return userId != null
                && currentUserId.equals(userId);
    }


    public void requireCurrentUser(Long userId) {

        if (!isCurrentUser(userId)) {

            throw new ForbiddenException(
                    "Access denied");
        }
    }

}
