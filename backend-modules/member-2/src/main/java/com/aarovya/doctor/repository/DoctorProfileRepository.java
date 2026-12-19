
package com.aarovya.doctor.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.doctor.entity.DoctorProfile;
import com.aarovya.doctor.enums.VerificationStatus;

@Repository
public interface DoctorProfileRepository
        extends JpaRepository<DoctorProfile, Long> {


    // Find doctor profile using user ID

    Optional<DoctorProfile> findByUserId(
            Long userId);


    // Check whether doctor profile already exists

    boolean existsByUserId(
            Long userId);


    // Check whether registration number exists

    boolean existsByRegistrationNumber(
            String registrationNumber);


    // Find doctor using registration number

    Optional<DoctorProfile> findByRegistrationNumber(
            String registrationNumber);


    // Find doctor using ID and verification status

    Optional<DoctorProfile> findByDoctorIdAndVerificationStatus(
            Long doctorId,
            VerificationStatus verificationStatus);


    // Find doctors using verification status

    Page<DoctorProfile> findByVerificationStatus(
            VerificationStatus verificationStatus,
            Pageable pageable);


    // Search doctors using specialization and status

    Page<DoctorProfile>
        findBySpecializationContainingIgnoreCaseAndVerificationStatus(
            String specialization,
            VerificationStatus verificationStatus,
            Pageable pageable);


    // Count doctors using verification status

    long countByVerificationStatus(
            VerificationStatus verificationStatus);

}
