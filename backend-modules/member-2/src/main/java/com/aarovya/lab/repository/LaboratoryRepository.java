
package com.aarovya.lab.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.lab.entity.Laboratory;
import com.aarovya.lab.enums.VerificationStatus;

@Repository
public interface LaboratoryRepository
        extends JpaRepository<Laboratory, Long> {


    // Find laboratories belonging to an owner

    Page<Laboratory> findByOwnerId(
            Long ownerId,
            Pageable pageable);


    // Check whether laboratory registration exists

    boolean existsByRegistrationNumber(
            String registrationNumber);


    // Find laboratory using registration number

    Optional<Laboratory> findByRegistrationNumber(
            String registrationNumber);


    // Find laboratory belonging to a specific owner

    Optional<Laboratory> findByLabIdAndOwnerId(
            Long labId,
            Long ownerId);


    // Find laboratories by verification status

    Page<Laboratory> findByVerificationStatus(
            VerificationStatus verificationStatus,
            Pageable pageable);


    // Find laboratory by ID and verification status

    Optional<Laboratory> findByLabIdAndVerificationStatus(
            Long labId,
            VerificationStatus verificationStatus);


    // Search verified laboratories by name

    Page<Laboratory>
        findByLabNameContainingIgnoreCaseAndVerificationStatus(
            String labName,
            VerificationStatus verificationStatus,
            Pageable pageable);


    // Count laboratories by verification status

    long countByVerificationStatus(
            VerificationStatus verificationStatus);

}
