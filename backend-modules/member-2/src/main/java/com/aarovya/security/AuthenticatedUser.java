
package com.aarovya.security;

import java.security.Principal;
import java.util.Objects;
import java.util.Set;

public final class AuthenticatedUser
        implements Principal {

    private final Long userId;

    private final Set<UserRole> roles;


    // Constructor

    public AuthenticatedUser(
            Long userId,
            Set<UserRole> roles) {

        if (userId == null || userId <= 0) {

            throw new IllegalArgumentException(
                    "Valid user ID is required");
        }

        Objects.requireNonNull(
                roles,
                "User roles are required");

        if (roles.isEmpty()) {

            throw new IllegalArgumentException(
                    "At least one user role is required");
        }

        this.userId = userId;

        this.roles = Set.copyOf(roles);
    }


    // Getters

    public Long getUserId() {

        return userId;
    }


    public Set<UserRole> getRoles() {

        return roles;
    }


    // Check whether user has a specific role

    public boolean hasRole(UserRole role) {

        return role != null
                && roles.contains(role);
    }


    // Check whether user has any allowed role

    public boolean hasAnyRole(
            UserRole... allowedRoles) {

        if (allowedRoles == null) {

            return false;
        }

        for (UserRole role : allowedRoles) {

            if (hasRole(role)) {

                return true;
            }
        }

        return false;
    }


    // Principal identity

    @Override
    public String getName() {

        return userId.toString();
    }

}
