package com.aarovya;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// Member 1 will provide the shared authentication configuration.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class AarovyaBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(AarovyaBackendApplication.class, args);
    }
}
