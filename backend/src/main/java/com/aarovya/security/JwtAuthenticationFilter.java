package com.aarovya.security;

import java.io.IOException;
import java.time.OffsetDateTime;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.aarovya.dao.AuthSessionDao;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

	private final JwtService jwtService;

	private final CustomUserDetailsService userDetailsService;

	private final AuthSessionDao authSessionDao;

	public JwtAuthenticationFilter(JwtService jwtService, CustomUserDetailsService userDetailsService,
			AuthSessionDao authSessionDao) {

		this.jwtService = jwtService;
		this.userDetailsService = userDetailsService;
		this.authSessionDao = authSessionDao;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {

		String authorizationHeader = request.getHeader("Authorization");

		if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {

			filterChain.doFilter(request, response);

			return;
		}

		String token = authorizationHeader.substring(7);

		try {

			String username = jwtService.extractUsername(token);

			if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {

				UserDetails userDetails = userDetailsService.loadUserByUsername(username);

				if (jwtService.isTokenValid(token, userDetails)) {

					Long userId = jwtService.extractUserId(token);

					Long sessionId = jwtService.extractSessionId(token);

					boolean activeSession = authSessionDao
							.existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(sessionId, userId,
									OffsetDateTime.now());

					if (activeSession) {
                        request.setAttribute("aarovyaAuthenticatedSessionId", sessionId);

						UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
								userDetails, null, userDetails.getAuthorities());

						authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

						SecurityContextHolder.getContext().setAuthentication(authentication);
					}
				}
			}

		} catch (JwtException | IllegalArgumentException | UsernameNotFoundException exception) {

			SecurityContextHolder.clearContext();
		}

		filterChain.doFilter(request, response);
	}
}