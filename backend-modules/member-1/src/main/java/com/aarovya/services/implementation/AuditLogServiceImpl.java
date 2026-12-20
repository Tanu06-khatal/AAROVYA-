package com.aarovya.services.implementation;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.aarovya.dao.AuditLogDao;
import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.AuditLogResponse;
import com.aarovya.entities.AuditLog;
import com.aarovya.entities.PatientProfile;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthorizationService;

import jakarta.servlet.http.HttpServletRequest;

@Service
@Transactional
public class AuditLogServiceImpl implements AuditLogService {

	private final AuditLogDao auditLogDao;
	private final PatientProfileDao patientProfileDao;
	private final UserDao userDao;
	private final AuthorizationService authorizationService;

	public AuditLogServiceImpl(AuditLogDao auditLogDao, PatientProfileDao patientProfileDao, UserDao userDao,
			AuthorizationService authorizationService) {

		this.auditLogDao = auditLogDao;
		this.patientProfileDao = patientProfileDao;
		this.userDao = userDao;
		this.authorizationService = authorizationService;
	}

	private HttpServletRequest getCurrentRequest() {

		if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes) {

			return attributes.getRequest();
		}

		return null;
	}

	private String getRequestId() {

		HttpServletRequest request = getCurrentRequest();

		if (request == null) {

			return UUID.randomUUID().toString();
		}

		Object requestId = request.getAttribute("requestId");

		if (requestId == null) {

			requestId = UUID.randomUUID().toString();

			request.setAttribute("requestId", requestId);
		}

		return requestId.toString();
	}

	private InetAddress getIpAddress() {

		HttpServletRequest request = getCurrentRequest();

		if (request == null) {

			return null;
		}

		String ipAddress = request.getRemoteAddr();

		if (ipAddress == null || ipAddress.isBlank()) {

			return null;
		}

		try {

			return InetAddress.getByName(ipAddress);

		} catch (UnknownHostException exception) {

			return null;
		}
	}

	private void saveAuditLog(Long actorId, Long patientProfileId, String resourceType, Long resourceId, String action,
			String outcome, String reason) {

		AuditLog auditLog = new AuditLog();

		if (actorId != null) {

			auditLog.setActor(userDao.findById(actorId).orElse(null));
		}

		if (patientProfileId != null) {

			auditLog.setPatientProfile(patientProfileDao.findById(patientProfileId).orElse(null));
		}

		auditLog.setResourceType(resourceType);
		auditLog.setResourceId(resourceId);
		auditLog.setAction(action);
		auditLog.setOutcome(outcome);
		auditLog.setReason(reason);
		auditLog.setRequestId(getRequestId());
		auditLog.setIpAddress(getIpAddress());

		auditLogDao.saveAndFlush(auditLog);
	}

	@Override
	@Transactional(propagation = Propagation.MANDATORY)
	public void logSuccess(Long actorId, Long patientProfileId, String resourceType, Long resourceId, String action,
			String reason) {

		saveAuditLog(actorId, patientProfileId, resourceType, resourceId, action, "SUCCESS", reason);
	}

	@Override
	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public void logDenied(Long actorId, Long patientProfileId, String resourceType, Long resourceId, String action,
			String reason) {

		saveAuditLog(actorId, patientProfileId, resourceType, resourceId, action, "DENIED", reason);
	}

	@Override
	@Transactional
	public Page<AuditLogResponse> getPatientAccessHistory(Long patientProfileId, Long userId, int page, int size) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(patientProfileId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		PatientProfile profile = optionalProfile.get();

		authorizationService.validateOwnerOrGuardian(profile, userId);

		if (page < 0 || size < 1 || size > 100) {

			throw new IllegalArgumentException("Invalid page number or page size");
		}

		Pageable pageable = PageRequest.of(page, size);

		Page<AuditLog> auditPage = auditLogDao
				.findByPatientProfile_PatientProfileIdOrderByCreatedAtDescAuditIdDesc(patientProfileId, pageable);

		List<AuditLogResponse> responses = new ArrayList<>();

		for (AuditLog auditLog : auditPage.getContent()) {

			responses.add(new AuditLogResponse(auditLog));
		}

		saveAuditLog(userId, patientProfileId, "AUDIT_LOG", patientProfileId, "VIEW", "SUCCESS", null);

		return new PageImpl<>(responses, pageable, auditPage.getTotalElements());
	}
}