package com.aarovya.dto;

import java.time.OffsetDateTime;

import com.aarovya.entities.AuditLog;

public class AuditLogResponse {

	private Long auditId;
	private Long actorId;
	private Long patientProfileId;
	private String resourceType;
	private Long resourceId;
	private String action;
	private String outcome;
	private String requestId;
	private OffsetDateTime createdAt;

	public AuditLogResponse(AuditLog auditLog) {

		this.auditId = auditLog.getAuditId();

		if (auditLog.getActor() != null) {

			this.actorId = auditLog.getActor().getUserId();
		}

		if (auditLog.getPatientProfile() != null) {

			this.patientProfileId = auditLog.getPatientProfile().getPatientProfileId();
		}

		this.resourceType = auditLog.getResourceType();
		this.resourceId = auditLog.getResourceId();
		this.action = auditLog.getAction();
		this.outcome = auditLog.getOutcome();
		this.requestId = auditLog.getRequestId();
		this.createdAt = auditLog.getCreatedAt();
	}

	public Long getAuditId() {
		return auditId;
	}

	public Long getActorId() {
		return actorId;
	}

	public Long getPatientProfileId() {
		return patientProfileId;
	}

	public String getResourceType() {
		return resourceType;
	}

	public Long getResourceId() {
		return resourceId;
	}

	public String getAction() {
		return action;
	}

	public String getOutcome() {
		return outcome;
	}

	public String getRequestId() {
		return requestId;
	}

	public OffsetDateTime getCreatedAt() {
		return createdAt;
	}
}