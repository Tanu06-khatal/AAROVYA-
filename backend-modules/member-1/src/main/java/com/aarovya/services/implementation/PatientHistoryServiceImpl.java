package com.aarovya.services.implementation;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.dao.PatientHistoryDao;
import com.aarovya.dao.PatientProfileDao;
import com.aarovya.dao.UserDao;
import com.aarovya.dto.PatientHistoryRequest;
import com.aarovya.dto.PatientHistoryResponse;
import com.aarovya.entities.PatientHistory;
import com.aarovya.entities.PatientProfile;
import com.aarovya.entities.User;
import com.aarovya.exception.DuplicateResourceException;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.services.AuditLogService;
import com.aarovya.services.AuthorizationService;
import com.aarovya.services.PatientHistoryService;

@Service
@Transactional
public class PatientHistoryServiceImpl implements PatientHistoryService {

	private final PatientHistoryDao patientHistoryDao;
	private final PatientProfileDao patientProfileDao;
	private final UserDao userDao;
	private final AuthorizationService authorizationService;
	private final AuditLogService auditLogService;

	public PatientHistoryServiceImpl(PatientHistoryDao patientHistoryDao, PatientProfileDao patientProfileDao,
			UserDao userDao, AuthorizationService authorizationService, AuditLogService auditLogService) {

		this.patientHistoryDao = patientHistoryDao;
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

	private PatientHistory findPatientHistory(Long historyId) {

		Optional<PatientHistory> optionalHistory = patientHistoryDao.findById(historyId);

		if (!optionalHistory.isPresent()) {

			throw new ResourceNotFoundException("Patient history not found");
		}

		return optionalHistory.get();
	}

	private User findUser(Long userId) {

		Optional<User> optionalUser = userDao.findById(userId);

		if (!optionalUser.isPresent()) {

			throw new ResourceNotFoundException("User not found");
		}

		return optionalUser.get();
	}

	private void applyRequest(PatientHistory history, PatientHistoryRequest request) {

		history.setHistoryType(request.getHistoryType().trim().toUpperCase(Locale.ROOT));

		history.setTitle(request.getTitle().trim());
		history.setDescription(request.getDescription());
		history.setEventDate(request.getEventDate());
	}

	private void validateAccess(PatientProfile profile, Long userId, String permission, Long resourceId,
			String action) {

		try {

			authorizationService.validateAccess(profile, userId, permission);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, profile.getPatientProfileId(), "PATIENT_HISTORY", resourceId, action,
					"ACCESS_DENIED");

			throw exception;
		}
	}

	@Override
	public Page<PatientHistoryResponse> getPatientHistory(Long patientProfileId, Long userId, int page, int size) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		validateAccess(profile, userId, "VIEW_HISTORY", null, "VIEW");

		if (page < 0 || size < 1 || size > 100) {

			throw new IllegalArgumentException("Invalid page number or page size");
		}

		Pageable pageable = PageRequest.of(page, size);

		Page<PatientHistory> historyPage = patientHistoryDao
				.findByPatientProfile_PatientProfileIdOrderByCreatedAtDescHistoryIdDesc(patientProfileId, pageable);

		List<PatientHistoryResponse> responses = new ArrayList<>();

		for (PatientHistory history : historyPage.getContent()) {

			responses.add(new PatientHistoryResponse(history));
		}

		auditLogService.logSuccess(userId, patientProfileId, "PATIENT_HISTORY", null, "VIEW", null);

		return new PageImpl<>(responses, pageable, historyPage.getTotalElements());
	}

	@Override
	public PatientHistoryResponse addPatientHistory(Long patientProfileId, Long userId, PatientHistoryRequest request) {

		PatientProfile profile = findPatientProfile(patientProfileId);

		validateAccess(profile, userId, "ADD_HISTORY", null, "CREATE");

		User createdBy = findUser(userId);

		PatientHistory history = new PatientHistory();

		history.setPatientProfile(profile);
		history.setCreatedBy(createdBy);

		applyRequest(history, request);

		PatientHistory savedHistory = patientHistoryDao.saveAndFlush(history);

		auditLogService.logSuccess(userId, patientProfileId, "PATIENT_HISTORY", savedHistory.getHistoryId(), "CREATE",
				null);

		return new PatientHistoryResponse(savedHistory);
	}

	@Override
	public PatientHistoryResponse correctPatientHistory(Long historyId, Long userId, PatientHistoryRequest request) {

		PatientHistory previousHistory = findPatientHistory(historyId);

		PatientProfile profile = previousHistory.getPatientProfile();

		try {

			authorizationService.validateOwnerOrGuardian(profile, userId);

		} catch (AccessDeniedException exception) {

			auditLogService.logDenied(userId, profile.getPatientProfileId(), "PATIENT_HISTORY", historyId, "CORRECT",
					"ACCESS_DENIED");

			throw exception;
		}

		if (patientHistoryDao.existsByPreviousHistory_HistoryId(historyId)) {

			throw new DuplicateResourceException("This history entry has already been corrected");
		}

		User createdBy = findUser(userId);

		PatientHistory correctedHistory = new PatientHistory();

		correctedHistory.setPatientProfile(profile);
		correctedHistory.setPreviousHistory(previousHistory);
		correctedHistory.setCreatedBy(createdBy);

		applyRequest(correctedHistory, request);

		PatientHistory savedHistory = patientHistoryDao.saveAndFlush(correctedHistory);

		auditLogService.logSuccess(userId, profile.getPatientProfileId(), "PATIENT_HISTORY",
				savedHistory.getHistoryId(), "CORRECT", null);

		return new PatientHistoryResponse(savedHistory);
	}
}