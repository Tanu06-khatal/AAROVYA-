
package com.aarovya.services;

import java.util.List;

import com.aarovya.dto.UpdateUserRequest;
import com.aarovya.dto.UserResponse;

public interface UserService {

    UserResponse getUserById(Long userId);

    List<UserResponse> getAllUsers();

    UserResponse updateUser(Long userId, UpdateUserRequest updatedUser);

    void deactivateUser(Long userId);
}
