package com.aarovya.dao;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.PatientRelationship;

@Repository
public interface PatientRelationshipDao
        extends JpaRepository<PatientRelationship, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from PatientRelationship r where r.relationshipId = :id")
    Optional<PatientRelationship> findForUpdate(@Param("id") Long id);

    List<PatientRelationship>
        findByPatientProfile_PatientProfileId(Long patientProfileId);

    List<PatientRelationship>
        findByGuardian_UserId(Long guardianId);

    boolean existsByGuardian_UserIdAndStatusAndVerifiedByIsNotNullAndVerifiedAtIsNotNull(Long guardianId, String status);

    boolean existsByPatientProfile_PatientProfileIdAndGuardian_UserId(
            Long patientProfileId,
            Long guardianId);

    boolean existsByPatientProfile_PatientProfileIdAndGuardian_UserIdAndStatusAndVerifiedByIsNotNullAndVerifiedAtIsNotNull(
            Long patientProfileId,
            Long guardianId,
            String status);
}