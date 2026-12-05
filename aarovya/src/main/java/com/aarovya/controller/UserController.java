
package com.aarovya.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.dto.UpdateUserRequest;
import com.aarovya.dto.UserResponse;
import com.aarovya.services.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Get user by ID
    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        UserResponse response = userService.getUserById(id);
        return response;
    }

    // Get all users
    @GetMapping
    public List<UserResponse> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers();
        return users;
    }

    // Update user details
    @PutMapping("/{id}")
    public UserResponse updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest updatedUser) {

        UserResponse response = userService.updateUser(id, updatedUser);
        return response;
    }

    // Deactivate user
    @PatchMapping("/{id}/deactivate")
    public String deactivateUser(@PathVariable Long id) {
        userService.deactivateUser(id);
        return "User deactivated successfully";
    }
}
