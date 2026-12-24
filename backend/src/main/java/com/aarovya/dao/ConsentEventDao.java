package com.aarovya.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.aarovya.entities.ConsentEvent;

public interface ConsentEventDao
        extends JpaRepository<ConsentEvent, Long> {

    List<ConsentEvent>
			findByConsent_ConsentIdOrderByCreatedAtAscConsentEventIdAsc(Long consentId);
}