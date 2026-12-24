package com.aarovya.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.LaboratoryProfile;

@Repository
public interface LaboratoryProfileDao
        extends JpaRepository<LaboratoryProfile, Long> {

    Optional<LaboratoryProfile> findFirstByUser_UserIdOrderByLaboratoryProfileIdAsc(Long userId);

    default Optional<LaboratoryProfile> findByUser_UserId(Long userId) {
        return findFirstByUser_UserIdOrderByLaboratoryProfileIdAsc(userId);
    }

    Optional<LaboratoryProfile> findByRegistrationNumber(
            String registrationNumber);

    boolean existsByUser_UserId(Long userId);

    boolean existsByVerificationStatus(String verificationStatus);

    boolean existsByVerificationStatusNot(String verificationStatus);

    default boolean existsByVerified(boolean verified) {
        if (verified) {
            return existsByVerificationStatus("APPROVED");
        }
        return existsByVerificationStatusNot("APPROVED");
    }
    
}
