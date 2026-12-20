package com.aarovya.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.PatientRelationship;

@Repository
public interface PatientRelationshipDao
        extends JpaRepository<PatientRelationship, Long> {

    List<PatientRelationship>
        findByPatientProfile_PatientProfileId(Long patientProfileId);

    List<PatientRelationship>
        findByGuardian_UserId(Long guardianId);

    boolean existsByPatientProfile_PatientProfileIdAndGuardian_UserId(
            Long patientProfileId,
            Long guardianId);

    boolean existsByPatientProfile_PatientProfileIdAndGuardian_UserIdAndStatusAndVerifiedByIsNotNullAndVerifiedAtIsNotNull(
            Long patientProfileId,
            Long guardianId,
            String status);
}