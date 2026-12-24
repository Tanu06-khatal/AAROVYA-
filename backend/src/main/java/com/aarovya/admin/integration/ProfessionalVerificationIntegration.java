package com.aarovya.admin.integration;

import com.aarovya.admin.enums.VerificationStatus;

/** Member 2 supplies the professional target lock and status update within the caller's transaction. */
public interface ProfessionalVerificationIntegration {

    // Lock the doctor or laboratory row for update and return its owner user ID; null if absent.
    Long lockOwnerId(Long doctorId, Long labId);

    // Apply the agreed onboarding and reapplication policy to the locked professional profile.
    boolean isEligibleToApply(Long doctorId, Long labId);

    // Update the professional verification status in the same transaction as the Member 3 application.
    void updateVerificationStatus(Long doctorId, Long labId, VerificationStatus status);
}
