package com.aarovya.services;

import java.util.List;

import com.aarovya.dto.DelegationRequest;
import com.aarovya.dto.DelegationResponse;
import com.aarovya.dto.RevokeDelegationRequest;

public interface DelegationService {

	DelegationResponse createDelegation(Long patientProfileId, Long userId, DelegationRequest request);

	List<DelegationResponse> getPatientDelegations(Long patientProfileId, Long userId);

	List<DelegationResponse> getMyDelegations(Long userId);

	DelegationResponse revokeDelegation(Long delegationId, Long userId, RevokeDelegationRequest request);
}