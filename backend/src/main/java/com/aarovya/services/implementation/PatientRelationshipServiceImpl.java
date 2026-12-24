package com.aarovya.services.implementation;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.PatientRelationshipDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.DependentRequest;
import com.aarovya.dto.PatientRelationshipResponse;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.PatientRelationship;
import com.aarovya.entities.User;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthorizationService;
import com.aarovya.services.PatientRelationshipService;

@Service
@Transactional
public class PatientRelationshipServiceImpl implements PatientRelationshipService {

	private final PatientRelationshipDao patientRelationshipDao;
	private final PatientProfileDao patientProfileDao;
	private final UserDao userDao;
	private final AuthorizationService authorizationService;
	private final AuditLogService auditLogService;

	public PatientRelationshipServiceImpl(PatientRelationshipDao patientRelationshipDao,
			PatientProfileDao patientProfileDao, UserDao userDao, AuthorizationService authorizationService,
			AuditLogService auditLogService) {

		this.patientRelationshipDao = patientRelationshipDao;
		this.patientProfileDao = patientProfileDao;
		this.userDao = userDao;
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

	private User findUser(Long userId) {

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	@Override
	public PatientRelationshipResponse createDependent(Long patientProfileId, Long userId, DependentRequest request) {

		PatientProfile parentProfile = findPatientProfile(patientProfileId);

		if (!authorizationService.isOwner(parentProfile, userId) || !"ACTIVE".equals(parentProfile.getStatus())) {

			auditLogService.logDenied(userId, patientProfileId, "PATIENT_RELATIONSHIP", null, "CREATE_DEPENDENT",
					"ACCESS_DENIED");

			throw new AccessDeniedException("Only the active profile owner can create dependents");
		}

		User guardian = findUser(userId);

		if (!"ACTIVE".equals(guardian.getStatus())) {

			auditLogService.logDenied(userId, patientProfileId, "PATIENT_RELATIONSHIP", null, "CREATE_DEPENDENT",
					"ACCOUNT_NOT_ACTIVE");

			throw new AccessDeniedException("Guardian account is not active");
		}

		PatientProfile dependentProfile = new PatientProfile();

		dependentProfile.setFullName(request.getFullName().trim());

		dependentProfile.setDateOfBirth(request.getDateOfBirth());

		dependentProfile.setPreferredLanguage(parentProfile.getPreferredLanguage());

		dependentProfile.setStatus("ACTIVE");

		PatientProfile savedProfile = patientProfileDao.saveAndFlush(dependentProfile);

		PatientRelationship relationship = new PatientRelationship();

		relationship.setPatientProfile(savedProfile);
		relationship.setGuardian(guardian);

		relationship.setRelationshipType(request.getRelationshipType().trim().toUpperCase(Locale.ROOT));

		relationship.setStatus("PENDING");

		PatientRelationship savedRelationship = patientRelationshipDao.saveAndFlush(relationship);

		auditLogService.logSuccess(userId, savedProfile.getPatientProfileId(), "PATIENT_PROFILE",
				savedProfile.getPatientProfileId(), "CREATE_DEPENDENT", null);

		auditLogService.logSuccess(userId, savedProfile.getPatientProfileId(), "PATIENT_RELATIONSHIP",
				savedRelationship.getRelationshipId(), "CREATE", "PENDING_VERIFICATION");

		return new PatientRelationshipResponse(savedRelationship);
	}

	@Override
	public List<PatientRelationshipResponse> getPatientRelationships(Long patientProfileId, Long userId) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		try {

			authorizationService.validateOwnerOrGuardian(profile, userId);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, patientProfileId, "PATIENT_RELATIONSHIP", null, "VIEW", "ACCESS_DENIED");

			throw exception;
		}

		List<PatientRelationship> relationships = patientRelationshipDao
				.findByPatientProfile_PatientProfileId(patientProfileId);

		List<PatientRelationshipResponse> responses = new ArrayList<>();

		for (PatientRelationship relationship : relationships) {

			responses.add(new PatientRelationshipResponse(relationship));
		}

		auditLogService.logSuccess(userId, patientProfileId, "PATIENT_RELATIONSHIP", null, "VIEW", null);

		return responses;
	}

	@Override
	public List<PatientRelationshipResponse> getMyDependents(Long userId) {

		User guardian = findUser(userId);

		if (!"ACTIVE".equals(guardian.getStatus())) {

			auditLogService.logDenied(userId, null, "PATIENT_RELATIONSHIP", null, "VIEW_DEPENDENTS",
					"ACCOUNT_NOT_ACTIVE");

			throw new AccessDeniedException("Guardian account is not active");
		}

		List<PatientRelationship> relationships = patientRelationshipDao.findByGuardian_UserId(userId);

		List<PatientRelationshipResponse> responses = new ArrayList<>();

		for (PatientRelationship relationship : relationships) {

			responses.add(new PatientRelationshipResponse(relationship));

			auditLogService.logSuccess(userId, relationship.getPatientProfile().getPatientProfileId(),
					"PATIENT_RELATIONSHIP", relationship.getRelationshipId(), "VIEW", null);
		}

		return responses;
	}

    @Override
    public PatientRelationshipResponse decide(Long relationshipId, Long reviewerId, boolean verified) {
        User reviewer = findUser(reviewerId);
        if (!"ACTIVE".equals(reviewer.getStatus())
                || reviewer.getRoles().stream().noneMatch(role -> "ADMIN".equals(role.getRoleName()))) {
            throw new AccessDeniedException("Administrator access is required");
        }
        PatientRelationship relationship = patientRelationshipDao.findForUpdate(relationshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Relationship not found"));
        Long patientId = relationship.getPatientProfile().getPatientProfileId();
        if (reviewerId.equals(relationship.getGuardian().getUserId())) {
            auditLogService.logDenied(reviewerId, patientId, "PATIENT_RELATIONSHIP", relationshipId,
                    "RELATIONSHIP_DECISION", "INDEPENDENT_REVIEW_REQUIRED");
            throw new AccessDeniedException("An independent administrator must review the relationship");
        }
        if (!"PENDING".equals(relationship.getStatus())) {
            throw new com.aarovya.exception.DuplicateResourceException("This relationship has already been reviewed");
        }
        if (verified && (!"ACTIVE".equals(relationship.getGuardian().getStatus())
                || !"ACTIVE".equals(relationship.getPatientProfile().getStatus()))) {
            throw new IllegalArgumentException("The guardian and dependent profile must be active");
        }
        relationship.setStatus(verified ? "VERIFIED" : "REJECTED");
        relationship.setVerifiedBy(reviewer);
        relationship.setVerifiedAt(OffsetDateTime.now());
        PatientRelationship saved = patientRelationshipDao.saveAndFlush(relationship);
        auditLogService.logSuccess(reviewerId, patientId, "PATIENT_RELATIONSHIP", relationshipId,
                "RELATIONSHIP_DECISION", saved.getStatus());
        return new PatientRelationshipResponse(saved);
    }
}