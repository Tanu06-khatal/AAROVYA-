package com.aarovya.services;

import java.util.List;

import com.aarovya.dto.DependentRequest;
import com.aarovya.dto.PatientRelationshipResponse;

public interface PatientRelationshipService {

	PatientRelationshipResponse createDependent(Long patientProfileId, Long userId, DependentRequest request);

	List<PatientRelationshipResponse> getPatientRelationships(Long patientProfileId, Long userId);

	List<PatientRelationshipResponse> getMyDependents(Long userId);
    PatientRelationshipResponse decide(Long relationshipId, Long reviewerId, boolean verified);
}