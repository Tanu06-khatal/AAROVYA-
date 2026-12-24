package com.aarovya.dto;

import com.aarovya.entities.Role;

public class RoleResponse {

	private Long roleId;
	private String roleName;
	private String description;

	public RoleResponse() {
	}

	public RoleResponse(Role role) {

		this.roleId = role.getRoleId();
		this.roleName = role.getRoleName();
		this.description = role.getDescription();
	}

	public Long getRoleId() {
		return roleId;
	}

	public String getRoleName() {
		return roleName;
	}

	public String getDescription() {
		return description;
	}
}