
package com.aarovya.integration;

import com.aarovya.security.PatientAccessPermission;

public interface PatientAccessGateway {


    // Verify that an account owns a patient profile

    boolean isPatientOwner(
            Long userId,
            Long patientId);


    // Verify authorized guardian access

    boolean hasGuardianAccess(
            Long guardianUserId,
            Long patientId,
            PatientAccessPermission permission);


    // Verify authorized doctor access

    boolean hasDoctorAccess(
            Long doctorUserId,
            Long patientId,
            PatientAccessPermission permission);

}
