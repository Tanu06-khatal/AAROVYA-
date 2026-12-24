package com.aarovya.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.aarovya.dto.MessageResponse;
import com.aarovya.dto.RoleAssignmentRequest;
import com.aarovya.dto.RoleResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.RoleService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class RoleController {

	private final RoleService roleService;

	public RoleController(RoleService roleService) {

		this.roleService = roleService;
	}

	@GetMapping("/roles")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<List<RoleResponse>> getAllRoles(@AuthenticationPrincipal CustomUserDetails userDetails) {

		List<RoleResponse> responses = roleService.getAllRoles(userDetails.getUserId());

		return ResponseEntity.ok(responses);
	}

	@GetMapping("/users/{userId}/roles")
	@PreAuthorize("isAuthenticated()")
	public ResponseEntity<List<RoleResponse>> getUserRoles(@PathVariable Long userId,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		List<RoleResponse> responses = roleService.getUserRoles(userId, userDetails.getUserId());

		return ResponseEntity.ok(responses);
	}

	@PostMapping("/users/{userId}/roles")
	@PreAuthorize("hasRole('ADMIN') and @sharedRecordIntegration.hasCurrentMfa(principal.userId)")
	public ResponseEntity<MessageResponse> assignRole(@PathVariable Long userId,
			@AuthenticationPrincipal CustomUserDetails userDetails, @Valid @RequestBody RoleAssignmentRequest request) {

		roleService.assignRole(userId, request.getRoleName(), userDetails.getUserId());

		return ResponseEntity.ok(new MessageResponse("Role assigned successfully"));
	}

	@DeleteMapping("/users/{userId}/roles/{roleName}")
	@PreAuthorize("hasRole('ADMIN') and @sharedRecordIntegration.hasCurrentMfa(principal.userId)")
	public ResponseEntity<MessageResponse> removeRole(@PathVariable Long userId, @PathVariable String roleName,
			@AuthenticationPrincipal CustomUserDetails userDetails) {

		roleService.removeRole(userId, roleName, userDetails.getUserId());

		return ResponseEntity.ok(new MessageResponse("Role removed successfully"));
	}
}