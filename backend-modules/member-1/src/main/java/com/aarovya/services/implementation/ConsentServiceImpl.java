package com.aarovya.services.implementation;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.ConsentDao;
import com.aarovya.dao.ConsentEventDao;
import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.ConsentRequest;
import com.aarovya.dto.ConsentResponse;
import com.aarovya.dto.ConsentEventResponse;
import com.aarovya.dto.RevokeConsentRequest;
import com.aarovya.entities.Consent;
import com.aarovya.entities.ConsentEvent;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthorizationService;
import com.aarovya.services.ConsentService;

@Service
@Transactional
public class ConsentServiceImpl implements ConsentService {

	private static final Set<String> ALLOWED_PERMISSIONS = Set.of("VIEW_RECORD", "DOWNLOAD_RECORD");

	private final ConsentDao consentDao;
	private final ConsentEventDao consentEventDao;
	private final PatientProfileDao patientProfileDao;
	private final UserDao userDao;
	private final AuthorizationService authorizationService;
	private final AuditLogService auditLogService;
	private final JdbcTemplate jdbcTemplate;

	public ConsentServiceImpl(ConsentDao consentDao, ConsentEventDao consentEventDao,
			PatientProfileDao patientProfileDao, UserDao userDao, AuthorizationService authorizationService,
			AuditLogService auditLogService, JdbcTemplate jdbcTemplate) {

		this.consentDao = consentDao;
		this.consentEventDao = consentEventDao;
		this.patientProfileDao = patientProfileDao;
		this.userDao = userDao;
		this.authorizationService = authorizationService;
		this.auditLogService = auditLogService;
		this.jdbcTemplate = jdbcTemplate;
	}

	private PatientProfile findPatientProfile(Long patientProfileId) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(patientProfileId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		return optionalProfile.get();
	}

	private User findUser(Long userId) {

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	private User findActiveUser(Long userId) {

		User user = findUser(userId);

		if (!"ACTIVE".equals(user.getStatus())) {

			throw new AccessDeniedException("User account is not active");
		}

		return user;
	}

	private Consent findConsent(Long consentId) {

		Optional<Consent> optionalConsent = consentDao.findById(consentId);

		if (!optionalConsent.isPresent()) {

			throw new ResourceNotFoundException("Consent not found");
		}

		return optionalConsent.get();
	}

	private Consent findConsentForUpdate(Long consentId) {

		Optional<Consent> optionalConsent = consentDao.findByConsentIdForUpdate(consentId);

		if (!optionalConsent.isPresent()) {

			throw new ResourceNotFoundException("Consent not found");
		}

		return optionalConsent.get();
	}

	private Set<String> validatePermissions(Set<String> permissions) {

		if (permissions == null || permissions.isEmpty()) {

			throw new IllegalArgumentException("At least one permission is required");
		}

		Set<String> validatedPermissions = new HashSet<>();

		for (String permission : permissions) {

			if (permission == null) {

				throw new IllegalArgumentException("Invalid consent permission");
			}

			String normalizedPermission = permission.trim().toUpperCase(Locale.ROOT);

			if (!ALLOWED_PERMISSIONS.contains(normalizedPermission)) {

				throw new IllegalArgumentException("Invalid consent permission");
			}

			validatedPermissions.add(normalizedPermission);
		}

		return validatedPermissions;
	}

	private boolean isMedicalRecordModuleAvailable() {

		Boolean available = jdbcTemplate
				.queryForObject("SELECT to_regclass('public.\"medicalRecords\"') " + "IS NOT NULL", Boolean.class);

		return Boolean.TRUE.equals(available);
	}

	private boolean isRecordOwnedByPatient(Long recordId, Long patientProfileId) {

		if (!isMedicalRecordModuleAvailable()) {
			return false;
		}

		Boolean exists = jdbcTemplate
				.queryForObject(
						"SELECT EXISTS (" + "SELECT 1 FROM public.\"medicalRecords\" " + "WHERE record_id = ? "
								+ "AND patient_id = ? " + "AND status = 'ACTIVE')",
						Boolean.class, recordId, patientProfileId);

		return Boolean.TRUE.equals(exists);
	}

	private void validateRecordOwnership(Long recordId, Long patientProfileId) {

		if (!isMedicalRecordModuleAvailable()) {

			throw new IllegalStateException("Medical records module is not available");
		}

		if (!isRecordOwnedByPatient(recordId, patientProfileId)) {

			throw new ResourceNotFoundException("Active medical record not found");
		}
	}

	private void saveConsentEvent(Consent consent, User actor, String action, String reason) {

		ConsentEvent consentEvent = new ConsentEvent();

		consentEvent.setConsent(consent);
		consentEvent.setActor(actor);
		consentEvent.setAction(action);
		consentEvent.setReason(reason);

		consentEventDao.saveAndFlush(consentEvent);
	}

	private void validateConsentAccess(Consent consent, Long userId) {

		findActiveUser(userId);

		PatientProfile profile = consent.getPatientProfile();

		if (!"ACTIVE".equals(profile.getStatus())) {

			throw new AccessDeniedException("Patient profile is not active");
		}

		if (authorizationService.isOwner(profile, userId) || authorizationService.isVerifiedGuardian(profile, userId)
				|| consent.getRecipient().getUserId().equals(userId)) {

			return;
		}

		throw new AccessDeniedException("Access to consent denied");
	}

	private ConsentResponse createConsentResponse(Consent consent, Long userId) {

		ConsentResponse response = new ConsentResponse(consent);

		boolean ownerOrGuardian = authorizationService.isOwner(consent.getPatientProfile(), userId)
				|| authorizationService.isVerifiedGuardian(consent.getPatientProfile(), userId);

		if (!ownerOrGuardian) {

			response.setRevokedReason(null);
		}

		return response;
	}

	@Override
	public ConsentResponse createConsent(Long patientProfileId, Long userId, ConsentRequest request) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		try {

			User grantedBy = findActiveUser(userId);

			authorizationService.validateOwnerOrGuardian(profile, userId);

			User recipient = findActiveUser(request.getRecipientId());

			if (userId.equals(recipient.getUserId()) || authorizationService.isOwner(profile, recipient.getUserId())) {

				throw new IllegalArgumentException("Consent cannot be granted to yourself " + "or the patient owner");
			}

			validateRecordOwnership(request.getRecordId(), patientProfileId);

			Set<String> permissions = validatePermissions(request.getPermissions());

			if (request.getExpiresAt() == null || !request.getExpiresAt().isAfter(OffsetDateTime.now())) {

				throw new IllegalArgumentException("Expiration date must be in the future");
			}

			Consent consent = new Consent();

			consent.setPatientProfile(profile);
			consent.setRecordId(request.getRecordId());
			consent.setRecipient(recipient);
			consent.setGrantedBy(grantedBy);
			consent.setPurpose(request.getPurpose().trim());
			consent.setPermissions(permissions);
			consent.setStatus("ACTIVE");
			consent.setExpiresAt(request.getExpiresAt());

			Consent savedConsent = consentDao.saveAndFlush(consent);

			saveConsentEvent(savedConsent, grantedBy, "GRANTED", null);

			auditLogService.logSuccess(userId, patientProfileId, "CONSENT", savedConsent.getConsentId(),
					"GRANT_CONSENT", null);

			return new ConsentResponse(savedConsent);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, patientProfileId, "CONSENT", null, "GRANT_CONSENT", "ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public List<ConsentResponse> getPatientConsents(Long patientProfileId, Long userId) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		try {

			findActiveUser(userId);

			authorizationService.validateOwnerOrGuardian(profile, userId);

			List<Consent> consents = consentDao.findByPatientProfile_PatientProfileId(patientProfileId);

			List<ConsentResponse> responses = new ArrayList<>();

			for (Consent consent : consents) {

				responses.add(new ConsentResponse(consent));
			}

			auditLogService.logSuccess(userId, patientProfileId, "CONSENT", null, "VIEW_PATIENT_CONSENTS", null);

			return responses;

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, patientProfileId, "CONSENT", null, "VIEW_PATIENT_CONSENTS",
					"ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public ConsentResponse getConsentById(Long consentId, Long userId) {

		Consent consent = findConsent(consentId);

		Long patientProfileId = consent.getPatientProfile().getPatientProfileId();

		try {

			validateConsentAccess(consent, userId);

			auditLogService.logSuccess(userId, patientProfileId, "CONSENT", consentId, "VIEW_CONSENT", null);

			return createConsentResponse(consent, userId);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, patientProfileId, "CONSENT", consentId, "VIEW_CONSENT", "ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public List<ConsentResponse> getMyReceivedConsents(Long userId) {

		findActiveUser(userId);

		List<Consent> consents = consentDao.findByRecipient_UserId(userId);

		List<ConsentResponse> responses = new ArrayList<>();

		for (Consent consent : consents) {

			if (!"ACTIVE".equals(consent.getPatientProfile().getStatus())) {

				continue;
			}

			responses.add(createConsentResponse(consent, userId));

			auditLogService.logSuccess(userId, consent.getPatientProfile().getPatientProfileId(), "CONSENT",
					consent.getConsentId(), "VIEW_RECEIVED_CONSENT", null);
		}

		return responses;
	}

	@Override
	public ConsentResponse revokeConsent(Long consentId, Long userId, RevokeConsentRequest request) {

		Consent consent = findConsentForUpdate(consentId);

		PatientProfile profile = consent.getPatientProfile();

		Long patientProfileId = profile.getPatientProfileId();

		try {

			User actor = findActiveUser(userId);

			if (!authorizationService.isOwner(profile, userId)
					&& !authorizationService.isVerifiedGuardian(profile, userId)) {

				throw new AccessDeniedException("Consent revocation denied");
			}

			if ("REVOKED".equals(consent.getStatus())) {

				return new ConsentResponse(consent);
			}

			String reason = null;

			if (request != null && request.getReason() != null && !request.getReason().isBlank()) {

				reason = request.getReason().trim();
			}

			consent.setStatus("REVOKED");
			consent.setRevokedAt(OffsetDateTime.now());
			consent.setRevokedReason(reason);

			Consent savedConsent = consentDao.saveAndFlush(consent);

			saveConsentEvent(savedConsent, actor, "REVOKED", reason);

			auditLogService.logSuccess(userId, patientProfileId, "CONSENT", consentId, "REVOKE_CONSENT",
					"REVOKED_BY_AUTHORIZED_USER");

			return new ConsentResponse(savedConsent);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, patientProfileId, "CONSENT", consentId, "REVOKE_CONSENT",
					"ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public List<ConsentEventResponse> getConsentEvents(Long consentId, Long userId) {

		Consent consent = findConsent(consentId);

		PatientProfile profile = consent.getPatientProfile();

		Long patientProfileId = profile.getPatientProfileId();

		try {

			findActiveUser(userId);

			authorizationService.validateOwnerOrGuardian(profile, userId);

			List<ConsentEvent> events = consentEventDao
					.findByConsent_ConsentIdOrderByCreatedAtAscConsentEventIdAsc(consentId);

			List<ConsentEventResponse> responses = new ArrayList<>();

			for (ConsentEvent event : events) {

				responses.add(new ConsentEventResponse(event));
			}

			auditLogService.logSuccess(userId, patientProfileId, "CONSENT", consentId, "VIEW_CONSENT_EVENTS", null);

			return responses;

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, patientProfileId, "CONSENT", consentId, "VIEW_CONSENT_EVENTS",
					"ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	@Transactional(readOnly = true)
	public boolean hasConsentPermission(Long patientProfileId, Long recordId, Long recipientId, String permission) {

		if (permission == null || !ALLOWED_PERMISSIONS.contains(permission)) {

			return false;
		}

		Optional<User> optionalRecipient = userDao.findById(recipientId);

		if (!optionalRecipient.isPresent() || !"ACTIVE".equals(optionalRecipient.get().getStatus())) {

			return false;
		}

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(patientProfileId);

		if (!optionalProfile.isPresent() || !"ACTIVE".equals(optionalProfile.get().getStatus())) {

			return false;
		}

		if (!isRecordOwnedByPatient(recordId, patientProfileId)) {

			return false;
		}

		List<Consent> consents = consentDao
				.findByPatientProfile_PatientProfileIdAndRecordIdAndRecipient_UserIdAndStatusAndRevokedAtIsNullAndExpiresAtGreaterThan(
						patientProfileId, recordId, recipientId, "ACTIVE", OffsetDateTime.now());

		PatientProfile profile = optionalProfile.get();

		for (Consent consent : consents) {

			User grantedBy = consent.getGrantedBy();

			if (!"ACTIVE".equals(grantedBy.getStatus())) {
				continue;
			}

			boolean validGrantor = authorizationService.isOwner(profile, grantedBy.getUserId())
					|| authorizationService.isVerifiedGuardian(profile, grantedBy.getUserId());

			if (validGrantor && consent.getPermissions().contains(permission)) {

				return true;
			}
		}

		return false;
	}
}