
package com.aarovya.integration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

@Component
@Profile("(dev | test) & !prod & !production")
public class DevAuditGateway implements AuditGateway {	

    private static final Logger logger =
            LoggerFactory.getLogger(DevAuditGateway.class);

    @PostConstruct
    public void initialize() {

        logger.info(
                "DEV AUDIT GATEWAY ACTIVATED SUCCESSFULLY");
    }

    @Override
    public void record(
            Long actorId,
            Long patientId,
            String resourceType,
            Long resourceId,
            String action,
            Outcome outcome,
            String reasonCode) {

        logger.info(
                "DEV AUDIT | Resource: {} | Action: {} | Outcome: {}",
                resourceType,
                action,
                outcome);
    }
}
