package com.aarovya.security;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.OffsetDateTime;

import jakarta.servlet.FilterChain;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

import com.aarovya.dao.AuthSessionDao;
import com.aarovya.entities.User;

import io.jsonwebtoken.MalformedJwtException;

class JwtAuthenticationFilterTest {

	private JwtService jwtService;
	private CustomUserDetailsService userDetailsService;
	private AuthSessionDao authSessionDao;
	private JwtAuthenticationFilter filter;

	@BeforeEach
	void setUp() {

		jwtService = mock(JwtService.class);
		userDetailsService = mock(CustomUserDetailsService.class);
		authSessionDao = mock(AuthSessionDao.class);

		filter = new JwtAuthenticationFilter(jwtService, userDetailsService, authSessionDao);

		SecurityContextHolder.clearContext();
	}

	@AfterEach
	void tearDown() {

		SecurityContextHolder.clearContext();
	}

	private User createUser(String email, String status) {

		User user = new User();

		user.setUserId(1L);
		user.setEmail(email);
		user.setStatus(status);

		return user;
	}

	@Test
	void authenticateActiveUserWithValidTokenAndSession() throws Exception {

		String token = "valid-token";
		String email = "active@gmail.com";

		User user = createUser(email, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		when(jwtService.extractUsername(token)).thenReturn(email);

		when(userDetailsService.loadUserByUsername(email)).thenReturn(userDetails);

		when(jwtService.isTokenValid(token, userDetails)).thenReturn(true);

		when(jwtService.extractUserId(token)).thenReturn(1L);

		when(jwtService.extractSessionId(token)).thenReturn(10L);

		when(authSessionDao.existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(eq(10L), eq(1L),
				any(OffsetDateTime.class))).thenReturn(true);

		MockHttpServletRequest request = new MockHttpServletRequest();

		request.addHeader("Authorization", "Bearer " + token);

		MockHttpServletResponse response = new MockHttpServletResponse();

		FilterChain chain = mock(FilterChain.class);

		filter.doFilter(request, response, chain);

		assertNotNull(SecurityContextHolder.getContext().getAuthentication());

		assertTrue(SecurityContextHolder.getContext().getAuthentication().isAuthenticated());

		assertEquals(email, SecurityContextHolder.getContext().getAuthentication().getName());

		verify(authSessionDao).existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(eq(10L), eq(1L),
				any(OffsetDateTime.class));

		verify(chain).doFilter(request, response);
	}

	@Test
	void rejectInactiveUserWithPreviouslyIssuedToken() throws Exception {

		String token = "previously-issued-token";
		String email = "inactive@gmail.com";

		User user = createUser(email, "INACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		assertFalse(userDetails.isEnabled());

		when(jwtService.extractUsername(token)).thenReturn(email);

		when(userDetailsService.loadUserByUsername(email)).thenReturn(userDetails);

		when(jwtService.isTokenValid(token, userDetails)).thenReturn(false);

		MockHttpServletRequest request = new MockHttpServletRequest();

		request.addHeader("Authorization", "Bearer " + token);

		MockHttpServletResponse response = new MockHttpServletResponse();

		FilterChain chain = mock(FilterChain.class);

		filter.doFilter(request, response, chain);

		assertNull(SecurityContextHolder.getContext().getAuthentication());

		verify(jwtService).isTokenValid(token, userDetails);

		verifyNoInteractions(authSessionDao);

		verify(chain).doFilter(request, response);
	}

	@Test
	void rejectTokenWithRevokedOrExpiredSession() throws Exception {

		String token = "inactive-session-token";
		String email = "patient@gmail.com";

		User user = createUser(email, "ACTIVE");

		UserDetails userDetails = new CustomUserDetails(user);

		when(jwtService.extractUsername(token)).thenReturn(email);

		when(userDetailsService.loadUserByUsername(email)).thenReturn(userDetails);

		when(jwtService.isTokenValid(token, userDetails)).thenReturn(true);

		when(jwtService.extractUserId(token)).thenReturn(1L);

		when(jwtService.extractSessionId(token)).thenReturn(10L);

		when(authSessionDao.existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(eq(10L), eq(1L),
				any(OffsetDateTime.class))).thenReturn(false);

		MockHttpServletRequest request = new MockHttpServletRequest();

		request.addHeader("Authorization", "Bearer " + token);

		MockHttpServletResponse response = new MockHttpServletResponse();

		FilterChain chain = mock(FilterChain.class);

		filter.doFilter(request, response, chain);

		assertNull(SecurityContextHolder.getContext().getAuthentication());

		verify(authSessionDao).existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(eq(10L), eq(1L),
				any(OffsetDateTime.class));

		verify(chain).doFilter(request, response);
	}

	@Test
	void rejectInvalidJwtToken() throws Exception {

		String token = "invalid-token";

		when(jwtService.extractUsername(token)).thenThrow(new MalformedJwtException("Invalid JWT token"));

		MockHttpServletRequest request = new MockHttpServletRequest();

		request.addHeader("Authorization", "Bearer " + token);

		MockHttpServletResponse response = new MockHttpServletResponse();

		FilterChain chain = mock(FilterChain.class);

		filter.doFilter(request, response, chain);

		assertNull(SecurityContextHolder.getContext().getAuthentication());

		verifyNoInteractions(userDetailsService, authSessionDao);

		verify(chain).doFilter(request, response);
	}

	@Test
	void continueFilterChainWithoutAuthorizationHeader() throws Exception {

		MockHttpServletRequest request = new MockHttpServletRequest();

		MockHttpServletResponse response = new MockHttpServletResponse();

		FilterChain chain = mock(FilterChain.class);

		filter.doFilter(request, response, chain);

		assertNull(SecurityContextHolder.getContext().getAuthentication());

		verifyNoInteractions(jwtService, userDetailsService, authSessionDao);

		verify(chain).doFilter(request, response);
	}

	@Test
	void continueFilterChainWithNonBearerAuthorizationHeader() throws Exception {

		MockHttpServletRequest request = new MockHttpServletRequest();

		request.addHeader("Authorization", "Basic invalid-credentials");

		MockHttpServletResponse response = new MockHttpServletResponse();

		FilterChain chain = mock(FilterChain.class);

		filter.doFilter(request, response, chain);

		assertNull(SecurityContextHolder.getContext().getAuthentication());

		verifyNoInteractions(jwtService, userDetailsService, authSessionDao);

		verify(chain).doFilter(request, response);
	}
}