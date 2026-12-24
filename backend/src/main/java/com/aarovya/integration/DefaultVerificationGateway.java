package com.aarovya.integration;

import org.springframework.stereotype.Component;
import com.aarovya.doctor.repository.DoctorProfileRepository;
import com.aarovya.lab.repository.LaboratoryRepository;

@Component
public class DefaultVerificationGateway implements VerificationGateway {
    private final DoctorProfileRepository doctors;
    private final LaboratoryRepository labs;
    private final IdentityGateway identity;

    public DefaultVerificationGateway(DoctorProfileRepository doctors, LaboratoryRepository labs,
            IdentityGateway identity) {
        this.doctors = doctors;
        this.labs = labs;
        this.identity = identity;
    }

    @Override
    public boolean isDoctorApproved(Long doctorId) {
        return doctors.findByDoctorIdAndVerificationStatus(doctorId,
                com.aarovya.doctor.enums.VerificationStatus.APPROVED)
                .map(doctor -> identity.hasRole(doctor.getUserId(), "DOCTOR")).orElse(false);
    }

    @Override
    public boolean isLaboratoryApproved(Long labId) {
        return labs.findByLabIdAndVerificationStatus(labId,
                com.aarovya.lab.enums.VerificationStatus.APPROVED)
                .map(lab -> identity.hasRole(lab.getOwnerId(), "LABORATORY")).orElse(false);
    }
}
