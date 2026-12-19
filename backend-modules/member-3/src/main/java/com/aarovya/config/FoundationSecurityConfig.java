package com.aarovya.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class FoundationSecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        // Keep access closed until Member 1 supplies JWT authentication and authorization.
        http.authorizeHttpRequests(requests -> requests.anyRequest().denyAll());
        return http.build();
    }
}
