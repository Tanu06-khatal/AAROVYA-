
package com.aarovya.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;

import org.springframework.security.config.annotation.method
        .configuration.EnableMethodSecurity;

import org.springframework.security.config.annotation.web
        .builders.HttpSecurity;

import org.springframework.security.config.annotation.web
        .configuration.EnableWebSecurity;

import org.springframework.security.config.annotation.web
        .configurers.AbstractHttpConfigurer;

import org.springframework.security.config.http
        .SessionCreationPolicy;

import org.springframework.security.oauth2.jwt.JwtDecoder;

import org.springframework.security.web.SecurityFilterChain;

import com.aarovya.security.JwtAuthenticationConverter;
import com.aarovya.security.JwtAuthenticationEntryPoint;
import com.aarovya.security.CustomAccessDeniedHandler;


@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {


    // ==========================================
    // 1. DEVELOPMENT AND TEST SECURITY
    // ==========================================

    @Bean
    @Profile("(dev | test) & !prod & !production")
    public SecurityFilterChain developmentSecurityFilterChain(

            HttpSecurity http,

            JwtDecoder jwtDecoder,

            JwtAuthenticationConverter jwtConverter,

            JwtAuthenticationEntryPoint authenticationEntryPoint,

            CustomAccessDeniedHandler accessDeniedHandler)

            throws Exception {


        // --------------------------------------
        // Stateless REST API configuration
        // --------------------------------------

        http.csrf(AbstractHttpConfigurer::disable);

        http.cors(Customizer.withDefaults());

        http.formLogin(AbstractHttpConfigurer::disable);

        http.httpBasic(AbstractHttpConfigurer::disable);

        http.logout(AbstractHttpConfigurer::disable);

        http.requestCache(AbstractHttpConfigurer::disable);

        http.sessionManagement(session ->
                session.sessionCreationPolicy(
                        SessionCreationPolicy.STATELESS));


        // --------------------------------------
        // Security exception handling
        // --------------------------------------

        http.exceptionHandling(exception ->
                exception
                    .authenticationEntryPoint(
                            authenticationEntryPoint)
                    .accessDeniedHandler(
                            accessDeniedHandler));


        // --------------------------------------
        // API authorization rules
        // --------------------------------------

        http.authorizeHttpRequests(auth -> auth


            // ==================================
            // 1. DOCTOR DIRECTORY
            // ==================================

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/doctors")
                .permitAll()

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/doctors/{doctorId}")
                .permitAll()

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/doctors/{doctorId}/availability")
                .permitAll()


            // ==================================
            // 2. DOCTOR PROFILE MANAGEMENT
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/doctors/me")
                .hasRole("DOCTOR")

            .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/v1/doctors/me")
                .hasRole("DOCTOR")


            // ==================================
            // 3. DOCTOR AVAILABILITY MANAGEMENT
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/doctors/me/availability")
                .hasRole("DOCTOR")

            .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/v1/availability/{availabilityId}")
                .hasRole("DOCTOR")


            // ==================================
            // 4. APPOINTMENTS
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/appointments")
                .hasAnyRole("PATIENT", "GUARDIAN")

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/appointments",
                    "/api/v1/appointments/{appointmentId}")
                .authenticated()

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/appointments/{appointmentId}/confirm")
                .hasRole("DOCTOR")

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/appointments/{appointmentId}/cancel",
                    "/api/v1/appointments/{appointmentId}/reschedule")
                .authenticated()


            // ==================================
            // 5. CONSULTATIONS
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/appointments/{appointmentId}/consultations")
                .hasRole("DOCTOR")

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/consultations/{consultationId}")
                .authenticated()

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/consultations/{consultationId}/messages")
                .authenticated()

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/consultations/{consultationId}/messages")
                .authenticated()

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/consultations/{consultationId}/close")
                .hasRole("DOCTOR")


            // ==================================
            // 6. CLINICAL NOTES
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/consultations/{consultationId}/notes",
                    "/api/v1/consultation-notes/{noteId}/finalize")
                .hasRole("DOCTOR")


            // ==================================
            // 7. PRESCRIPTIONS
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/consultations/{consultationId}/prescriptions")
                .hasRole("DOCTOR")

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/consultations/{consultationId}/prescriptions")
                .authenticated()


            // ==================================
            // 8. LABORATORY DIRECTORY
            // ==================================

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/laboratories",
                    "/api/v1/laboratories/{labId}/tests")
                .permitAll()


            // ==================================
            // 9. LABORATORY MANAGEMENT
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/laboratories",
                    "/api/v1/laboratories/me/tests")
                .hasRole("LABORATORY")

            .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/v1/lab-tests/{testId}")
                .hasRole("LABORATORY")


            // ==================================
            // 10. LAB BOOKINGS
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/lab-bookings")
                .hasAnyRole(
                        "PATIENT",
                        "GUARDIAN",
                        "LABORATORY")

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/lab-bookings",
                    "/api/v1/lab-bookings/{bookingId}")
                .authenticated()

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/lab-bookings/{bookingId}/cancel")
                .authenticated()

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/lab-bookings/{bookingId}/specimens")
                .hasRole("LABORATORY")


            // ==================================
            // 11. LAB RESULTS
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/lab-bookings/{bookingId}/results",
                    "/api/v1/lab-results/{resultId}/validate",
                    "/api/v1/lab-results/{resultId}/publish")
                .hasRole("LABORATORY")

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/lab-results/{resultId}")
                .authenticated()


            // ==================================
            // 12. MEDICATION MANAGEMENT
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/patients/{patientId}/medications",
                    "/api/v1/medications/{medicationId}/schedules",
                    "/api/v1/medication-schedules/{scheduleId}/dose-reports")
                .hasAnyRole("PATIENT", "GUARDIAN")

            .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/v1/medications/{medicationId}",
                    "/api/v1/medication-schedules/{scheduleId}")
                .hasAnyRole("PATIENT", "GUARDIAN")

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/patients/{patientId}/medications",
                    "/api/v1/patients/{patientId}/dose-events")
                .hasAnyRole("PATIENT", "GUARDIAN")


            // ==================================
            // 13. NOTIFICATIONS
            // ==================================

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/notifications")
                .authenticated()

            .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/v1/notifications/{notificationId}")
                .authenticated()


            // ==================================
            // 14. PAYMENT WEBHOOK
            // ==================================
            // Authentication is handled by
            // mandatory HMAC signature verification.

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/payments/webhooks/{provider}")
                .permitAll()


            // ==================================
            // 15. PAYMENT MANAGEMENT
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/payments/intents")
                .hasAnyRole("PATIENT", "GUARDIAN")

            .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/payments/{paymentId}")
                .hasAnyRole("PATIENT", "GUARDIAN")


            // ==================================
            // 16. MOCK CHECKOUT
            // ==================================

            .requestMatchers(
                    HttpMethod.POST,
                    "/api/v1/payments/{paymentId}/mock-checkout")
                .hasAnyRole("PATIENT", "GUARDIAN")


            // ==================================
            // 17. DENY UNREGISTERED ENDPOINTS
            // ==================================

            .anyRequest()
                .denyAll()
        );


        // --------------------------------------
        // JWT authentication configuration
        // --------------------------------------

        http.oauth2ResourceServer(oauth2 ->
                oauth2

                    .authenticationEntryPoint(
                            authenticationEntryPoint)

                    .accessDeniedHandler(
                            accessDeniedHandler)

                    .jwt(jwt ->
                            jwt
                                .decoder(jwtDecoder)
                                .jwtAuthenticationConverter(
                                        jwtConverter)));


        return http.build();
    }


    // ==========================================
    // 2. FAIL-CLOSED SECURITY
    // ==========================================
    // No development JWT authentication is allowed
    // outside approved development/test profiles.
    // Production integration will be implemented later.

    @Bean
    @Profile("(!dev & !test) | prod | production")
    public SecurityFilterChain restrictedSecurityFilterChain(

            HttpSecurity http,

            JwtAuthenticationEntryPoint authenticationEntryPoint,

            CustomAccessDeniedHandler accessDeniedHandler)

            throws Exception {


        // --------------------------------------
        // Disable unused authentication mechanisms
        // --------------------------------------

        http.csrf(AbstractHttpConfigurer::disable);

        http.formLogin(AbstractHttpConfigurer::disable);

        http.httpBasic(AbstractHttpConfigurer::disable);

        http.logout(AbstractHttpConfigurer::disable);

        http.requestCache(AbstractHttpConfigurer::disable);


        // --------------------------------------
        // Stateless session configuration
        // --------------------------------------

        http.sessionManagement(session ->
                session.sessionCreationPolicy(
                        SessionCreationPolicy.STATELESS));


        // --------------------------------------
        // Security exception handling
        // --------------------------------------

        http.exceptionHandling(exception ->
                exception
                    .authenticationEntryPoint(
                            authenticationEntryPoint)
                    .accessDeniedHandler(
                            accessDeniedHandler));


        // --------------------------------------
        // Deny all requests until integration
        // --------------------------------------

        http.authorizeHttpRequests(auth ->
                auth.anyRequest().denyAll());


        return http.build();
    }

}
