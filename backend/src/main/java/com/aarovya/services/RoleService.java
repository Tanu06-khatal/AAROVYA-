package com.aarovya.services;

import java.util.List;

import com.aarovya.dto.RoleResponse;

public interface RoleService {

	List<RoleResponse> getAllRoles(Long actorId);

	List<RoleResponse> getUserRoles(Long userId, Long actorId);

	void assignRole(Long userId, String roleName, Long actorId);

	void removeRole(Long userId, String roleName, Long actorId);
}