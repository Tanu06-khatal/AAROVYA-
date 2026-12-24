package com.aarovya;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

import com.aarovya.hospital.config.MapApiProperties;

@SpringBootApplication
@EnableConfigurationProperties(MapApiProperties.class)
public class AarovyaApplication {

    public static void main(String[] args) {
        SpringApplication.run(AarovyaApplication.class, args);
    }
}
