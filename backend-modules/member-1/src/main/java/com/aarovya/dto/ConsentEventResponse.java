package com.aarovya.dto;

import java.time.OffsetDateTime;

import com.aarovya.entities.ConsentEvent;

public class ConsentEventResponse {

	private Long consentEventId;
	private Long consentId;
	private Long actorId;
	private String action;
	private OffsetDateTime createdAt;

	public ConsentEventResponse() {
	}

	public ConsentEventResponse(ConsentEvent consentEvent) {

		this.consentEventId = consentEvent.getConsentEventId();

		this.consentId = consentEvent.getConsent().getConsentId();

		this.actorId = consentEvent.getActor().getUserId();

		this.action = consentEvent.getAction();

		this.createdAt = consentEvent.getCreatedAt();
	}

	public Long getConsentEventId() {
		return consentEventId;
	}

	public Long getConsentId() {
		return consentId;
	}

	public Long getActorId() {
		return actorId;
	}

	public String getAction() {
		return action;
	}

	public OffsetDateTime getCreatedAt() {
		return createdAt;
	}
}