package com.aarovya.entities;

import java.time.OffsetDateTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

@Entity
@Table(name = "\"auditLogs\"")
public class AuditLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "audit_id")
	private Long auditId;

	@JsonIgnore
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "actor_id")
	private User actor;

	@JsonIgnore
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "patient_id")
	private PatientProfile patientProfile;

	@Column(name = "resource_type", nullable = false, length = 50)
	private String resourceType;

	@Column(name = "resource_id")
	private Long resourceId;

	@Column(name = "action", nullable = false, length = 50)
	private String action;

	@Column(name = "outcome", nullable = false, length = 20)
	private String outcome;

	@Column(name = "reason", columnDefinition = "TEXT")
	private String reason;

	@Column(name = "request_id", nullable = false, length = 100)
	private String requestId;

	@JdbcTypeCode(SqlTypes.INET)
	@Column(name = "ip_address", columnDefinition = "inet")
	private java.net.InetAddress ipAddress;

	@Column(name = "created_at", nullable = false, updatable = false)
	private OffsetDateTime createdAt;

	public AuditLog() {
	}

	@PrePersist
	public void onCreate() {

		createdAt = OffsetDateTime.now();
	}

	public Long getAuditId() {
		return auditId;
	}

	public void setAuditId(Long auditId) {
		this.auditId = auditId;
	}

	public User getActor() {
		return actor;
	}

	public void setActor(User actor) {
		this.actor = actor;
	}

	public PatientProfile getPatientProfile() {
		return patientProfile;
	}

	public void setPatientProfile(PatientProfile patientProfile) {
		this.patientProfile = patientProfile;
	}

	public String getResourceType() {
		return resourceType;
	}

	public void setResourceType(String resourceType) {
		this.resourceType = resourceType;
	}

	public Long getResourceId() {
		return resourceId;
	}

	public void setResourceId(Long resourceId) {
		this.resourceId = resourceId;
	}

	public String getAction() {
		return action;
	}

	public void setAction(String action) {
		this.action = action;
	}

	public String getOutcome() {
		return outcome;
	}

	public void setOutcome(String outcome) {
		this.outcome = outcome;
	}

	public String getReason() {
		return reason;
	}

	public void setReason(String reason) {
		this.reason = reason;
	}

	public String getRequestId() {
		return requestId;
	}

	public void setRequestId(String requestId) {
		this.requestId = requestId;
	}

	public java.net.InetAddress getIpAddress() {
		return ipAddress;
	}

	public void setIpAddress(java.net.InetAddress ipAddress) {
		this.ipAddress = ipAddress;
	}

	public OffsetDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(OffsetDateTime createdAt) {
		this.createdAt = createdAt;
	}
}