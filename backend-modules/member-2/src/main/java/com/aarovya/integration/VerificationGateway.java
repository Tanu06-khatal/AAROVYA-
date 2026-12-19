
package com.aarovya.integration;

public interface VerificationGateway {

    boolean isDoctorApproved(Long doctorId);

    boolean isLaboratoryApproved(Long labId);
}
