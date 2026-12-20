package com.aarovya.services;

import java.util.List;

import com.aarovya.dto.ConsentRequest;
import com.aarovya.dto.ConsentResponse;
import com.aarovya.dto.ConsentEventResponse;
import com.aarovya.dto.RevokeConsentRequest;

public interface ConsentService {

	ConsentResponse createConsent(Long patientProfileId, Long userId, ConsentRequest request);

	List<ConsentResponse> getPatientConsents(Long patientProfileId, Long userId);

	ConsentResponse getConsentById(Long consentId, Long userId);

	List<ConsentResponse> getMyReceivedConsents(Long userId);

	ConsentResponse revokeConsent(Long consentId, Long userId, RevokeConsentRequest request);

	List<ConsentEventResponse> getConsentEvents(Long consentId, Long userId);

	boolean hasConsentPermission(Long patientProfileId, Long recordId, Long recipientId, String permission);
}