package com.aarovya.services.implementation;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.EmergencyContactDao;
import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dto.EmergencyContactRequest;
import com.aarovya.dto.EmergencyContactResponse;
import com.aarovya.entities.EmergencyContact;
import com.aarovya.entities.PatientProfile;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthorizationService;
import com.aarovya.services.EmergencyContactService;

@Service
@Transactional
public class EmergencyContactServiceImpl implements EmergencyContactService {

	private static final Logger logger = LoggerFactory.getLogger(EmergencyContactServiceImpl.class);

	private final EmergencyContactDao emergencyContactDao;
	private final PatientProfileDao patientProfileDao;
	private final AuthorizationService authorizationService;
	private final AuditLogService auditLogService;

	public EmergencyContactServiceImpl(EmergencyContactDao emergencyContactDao, PatientProfileDao patientProfileDao,
			AuthorizationService authorizationService, AuditLogService auditLogService) {

		this.emergencyContactDao = emergencyContactDao;
		this.patientProfileDao = patientProfileDao;
		this.authorizationService = authorizationService;
		this.auditLogService = auditLogService;
	}

	private PatientProfile findPatientProfile(Long patientProfileId) {

		Optional<PatientProfile> optionalProfile = patientProfileDao.findById(patientProfileId);

		if (!optionalProfile.isPresent()) {

			throw new ResourceNotFoundException("Patient profile not found");
		}

		return optionalProfile.get();
	}

	private EmergencyContact findEmergencyContact(Long contactId) {

		Optional<EmergencyContact> optionalContact = emergencyContactDao.findById(contactId);

		if (!optionalContact.isPresent()) {

			throw new ResourceNotFoundException("Emergency contact not found");
		}

		return optionalContact.get();
	}

	private void applyRequest(EmergencyContact contact, EmergencyContactRequest request) {

		contact.setContactName(request.getContactName().trim());
		contact.setRelationship(request.getRelationship().trim());
		contact.setPhoneNumber(request.getPhoneNumber().trim());
		contact.setPriority(request.getPriority());
	}

	private void validateAccess(PatientProfile profile, Long userId, String permission, Long resourceId,
			String action) {

		try {

			authorizationService.validateAccess(profile, userId, permission);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, profile.getPatientProfileId(), "EMERGENCY_CONTACT", resourceId, action,
					"ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public List<EmergencyContactResponse> getEmergencyContacts(Long patientProfileId, Long userId) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		validateAccess(profile, userId, "VIEW_EMERGENCY_CONTACTS", null, "VIEW");

		List<EmergencyContact> contacts = emergencyContactDao
				.findByPatientProfile_PatientProfileIdOrderByPriorityAscContactIdAsc(patientProfileId);

		List<EmergencyContactResponse> responses = new ArrayList<>();

		for (EmergencyContact contact : contacts) {

			responses.add(new EmergencyContactResponse(contact));
		}

		auditLogService.logSuccess(userId, patientProfileId, "EMERGENCY_CONTACT", null, "VIEW", null);

		return responses;
	}

	@Override
	public EmergencyContactResponse addEmergencyContact(Long patientProfileId, Long userId,
			EmergencyContactRequest request) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		validateAccess(profile, userId, "MANAGE_EMERGENCY_CONTACTS", null, "CREATE");

		EmergencyContact contact = new EmergencyContact();

		contact.setPatientProfile(profile);

		applyRequest(contact, request);

		EmergencyContact savedContact = emergencyContactDao.saveAndFlush(contact);

		auditLogService.logSuccess(userId, patientProfileId, "EMERGENCY_CONTACT", savedContact.getContactId(), "CREATE",
				null);

		logger.info("Emergency contact added. Contact ID: {}", savedContact.getContactId());

		return new EmergencyContactResponse(savedContact);
	}

	@Override
	public EmergencyContactResponse updateEmergencyContact(Long contactId, Long userId,
			EmergencyContactRequest request) {

		EmergencyContact contact = findEmergencyContact(contactId);

		PatientProfile profile = contact.getPatientProfile();

		validateAccess(profile, userId, "MANAGE_EMERGENCY_CONTACTS", contactId, "UPDATE");

		applyRequest(contact, request);

		EmergencyContact updatedContact = emergencyContactDao.saveAndFlush(contact);

		auditLogService.logSuccess(userId, profile.getPatientProfileId(), "EMERGENCY_CONTACT", contactId, "UPDATE",
				null);

		logger.info("Emergency contact updated. Contact ID: {}", contactId);

		return new EmergencyContactResponse(updatedContact);
	}

	@Override
	public void deleteEmergencyContact(Long contactId, Long userId) {

		EmergencyContact contact = findEmergencyContact(contactId);

		PatientProfile profile = contact.getPatientProfile();

		validateAccess(profile, userId, "MANAGE_EMERGENCY_CONTACTS", contactId, "DELETE");

		Long patientProfileId = profile.getPatientProfileId();

		emergencyContactDao.delete(contact);

		auditLogService.logSuccess(userId, patientProfileId, "EMERGENCY_CONTACT", contactId, "DELETE", null);

		logger.info("Emergency contact deleted. Contact ID: {}", contactId);
	}
}