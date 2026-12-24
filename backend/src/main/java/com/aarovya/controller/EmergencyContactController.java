package com.aarovya.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.aarovya.dto.EmergencyContactRequest;
import com.aarovya.dto.EmergencyContactResponse;
import com.aarovya.security.CustomUserDetails;
import com.aarovya.services.EmergencyContactService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@PreAuthorize("isAuthenticated()")
public class EmergencyContactController {

    private final EmergencyContactService emergencyContactService;

    public EmergencyContactController(
            EmergencyContactService emergencyContactService) {

        this.emergencyContactService = emergencyContactService;
    }

    // Get all emergency contacts
    @GetMapping("/patient-profiles/{patientProfileId}/emergency-contacts")
    public List<EmergencyContactResponse> getEmergencyContacts(
            @PathVariable Long patientProfileId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        return emergencyContactService.getEmergencyContacts(
                patientProfileId,
                userDetails.getUserId());
    }

    // Add an emergency contact
    @PostMapping("/patient-profiles/{patientProfileId}/emergency-contacts")
    @ResponseStatus(HttpStatus.CREATED)
    public EmergencyContactResponse addEmergencyContact(
            @PathVariable Long patientProfileId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody EmergencyContactRequest request) {

        return emergencyContactService.addEmergencyContact(
                patientProfileId,
                userDetails.getUserId(),
                request);
    }

    // Update an emergency contact
    @PatchMapping("/emergency-contacts/{contactId}")
    public EmergencyContactResponse updateEmergencyContact(
            @PathVariable Long contactId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody EmergencyContactRequest request) {

        return emergencyContactService.updateEmergencyContact(
                contactId,
                userDetails.getUserId(),
                request);
    }

    // Delete an emergency contact
    @DeleteMapping("/emergency-contacts/{contactId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEmergencyContact(
            @PathVariable Long contactId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        emergencyContactService.deleteEmergencyContact(
                contactId,
                userDetails.getUserId());
    }
}