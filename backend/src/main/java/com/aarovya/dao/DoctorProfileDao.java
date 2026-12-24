package com.aarovya.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.DoctorProfile;

@Repository
public interface DoctorProfileDao
        extends JpaRepository<DoctorProfile, Long> {

    Optional<DoctorProfile> findByUser_UserId(Long userId);

    Optional<DoctorProfile> findByMedicalRegistrationNumber(
            String medicalRegistrationNumber);

    boolean existsByUser_UserId(Long userId);
    
    @Query("SELECT d FROM IdentityDoctorProfile d JOIN FETCH d.user WHERE d.user.userId = :userId")
    Optional<DoctorProfile> findProfileWithUserByUserId(
            @Param("userId") Long userId);
    
    @Query("SELECT d FROM IdentityDoctorProfile d JOIN FETCH d.user WHERE d.doctorProfileId = :profileId")
    Optional<DoctorProfile> findProfileWithUserByProfileId(
            @Param("profileId") Long profileId);
}
