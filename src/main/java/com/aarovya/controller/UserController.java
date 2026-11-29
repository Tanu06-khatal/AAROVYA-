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

import com.aarovya.entities.User;
import com.aarovya.services.UserService;
@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('Admin')")
public class UserController {

	private final UserService userService;

    public UserController(UserService userService) {
    	this.userService = userService;
    }

    // Get user by ID
    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {

        User user = userService.getUserById(id);

        return user;
    }

    // Get all users
    @GetMapping
    public  List<User> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return users;
    }

    // Update user details
    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id,@RequestBody User updatedUser) {
        User savedUser = userService.updateUser(id, updatedUser);
        return savedUser;
    }

    // Deactivate user
    @PatchMapping("/{id}/deactivate")
    public String  deactivateUser(@PathVariable Long id) {
        userService.deactivateUser(id);
        return "User deactivated successfully";
    }
}
