package com.aarovya.emergency.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.emergency.entity.EmergencyProfile;

import jakarta.persistence.LockModeType;

public interface EmergencyProfileRepository extends JpaRepository<EmergencyProfile, Long> {

    Optional<EmergencyProfile> findByPatientId(Long patientId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from EmergencyProfile p where p.patientId = :patientId")
    Optional<EmergencyProfile> findByPatientIdForUpdate(@Param("patientId") Long patientId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from EmergencyProfile p where p.emergencyProfileId = :profileId")
    Optional<EmergencyProfile> findByIdForUpdate(@Param("profileId") Long profileId);
}
