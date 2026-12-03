package com.aarovya.services;

import java.util.Map;

import com.aarovya.entities.User;

public interface AuthService {

    Map<String, Object> registerUser(User request, String roleName);

    Map<String, Object> loginUser(User request);
}