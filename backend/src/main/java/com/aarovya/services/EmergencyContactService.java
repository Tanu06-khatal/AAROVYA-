package com.aarovya.services;

import java.util.List;

import com.aarovya.dto.EmergencyContactRequest;
import com.aarovya.dto.EmergencyContactResponse;

public interface EmergencyContactService {

    List<EmergencyContactResponse> getEmergencyContacts(
            Long patientProfileId, Long userId);

    EmergencyContactResponse addEmergencyContact(
            Long patientProfileId,
            Long userId,
            EmergencyContactRequest request);

    EmergencyContactResponse updateEmergencyContact(
            Long contactId,
            Long userId,
            EmergencyContactRequest request);

    void deleteEmergencyContact(
            Long contactId, Long userId);
}