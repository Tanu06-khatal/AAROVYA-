package com.aarovya.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.aarovya.entities.UserRole;

public interface UserRoleDao extends JpaRepository<UserRole, Long> {

	List<UserRole> findByUser_UserId(Long userId);

	List<UserRole> findByRole_RoleId(Long roleId);

	Optional<UserRole> findByUser_UserIdAndRole_RoleId(Long userId, Long roleId);

	boolean existsByUser_UserIdAndRole_RoleId(Long userId, Long roleId);
}