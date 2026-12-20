package com.aarovya.controller;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.aarovya.config.SecurityConfig;
import com.aarovya.dao.AuthSessionDao;
import com.aarovya.security.CustomAccessDeniedHandler;
import com.aarovya.security.CustomAuthenticationEntryPoint;
import com.aarovya.security.CustomUserDetailsService;
import com.aarovya.security.JwtAuthenticationFilter;
import com.aarovya.security.JwtService;
import com.aarovya.services.AdminService;

@WebMvcTest(AdminController.class)
@Import({ SecurityConfig.class, JwtAuthenticationFilter.class, CustomAuthenticationEntryPoint.class,
		CustomAccessDeniedHandler.class })
class AdminControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private AdminService adminService;

	@MockitoBean
	private CustomUserDetailsService userDetailsService;

	@MockitoBean
	private JwtService jwtService;

	@MockitoBean
	private AuthSessionDao authSessionDao;

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminCanAccessDoctorVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/doctors/1/verify")).andExpect(status().isOk());

		verify(adminService).verifyDoctor(1L);
	}

	@Test
	@WithMockUser(roles = "ADMIN")
	void adminCanAccessLaboratoryVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/laboratories/1/verify")).andExpect(status().isOk());

		verify(adminService).verifyLaboratory(1L);
	}

	@Test
	@WithMockUser(roles = "PATIENT")
	void patientCannotAccessDoctorVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/doctors/1/verify")).andExpect(status().isForbidden());

		verifyNoInteractions(adminService);
	}

	@Test
	@WithMockUser(roles = "PATIENT")
	void patientCannotAccessLaboratoryVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/laboratories/1/verify")).andExpect(status().isForbidden());

		verifyNoInteractions(adminService);
	}

	@Test
	@WithMockUser(roles = "DOCTOR")
	void doctorCannotAccessDoctorVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/doctors/1/verify")).andExpect(status().isForbidden());

		verifyNoInteractions(adminService);
	}

	@Test
	@WithMockUser(roles = "DOCTOR")
	void doctorCannotAccessLaboratoryVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/laboratories/1/verify")).andExpect(status().isForbidden());

		verifyNoInteractions(adminService);
	}

	@Test
	@WithMockUser(roles = "LABORATORY")
	void laboratoryCannotAccessDoctorVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/doctors/1/verify")).andExpect(status().isForbidden());

		verifyNoInteractions(adminService);
	}

	@Test
	@WithMockUser(roles = "LABORATORY")
	void laboratoryCannotAccessLaboratoryVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/laboratories/1/verify")).andExpect(status().isForbidden());

		verifyNoInteractions(adminService);
	}

	@Test
	void unauthenticatedUserCannotAccessDoctorVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/doctors/1/verify")).andExpect(status().isUnauthorized());

		verifyNoInteractions(adminService);
	}

	@Test
	void unauthenticatedUserCannotAccessLaboratoryVerificationEndpoint() throws Exception {

		mockMvc.perform(patch("/api/admin/laboratories/1/verify")).andExpect(status().isUnauthorized());

		verifyNoInteractions(adminService);
	}
}