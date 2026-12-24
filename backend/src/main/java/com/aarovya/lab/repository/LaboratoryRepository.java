
package com.aarovya.lab.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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

    @Query("""
            SELECT l FROM Laboratory l WHERE l.verificationStatus = :status
            AND EXISTS (SELECT u.userId FROM User u JOIN u.roles r WHERE u.userId = l.ownerId
                AND u.status = 'ACTIVE' AND r.roleName = 'LABORATORY')
            """)
    Page<Laboratory> findByVerificationStatus(@Param("status") VerificationStatus verificationStatus, Pageable pageable);


    // Find laboratory by ID and verification status

    @Query("""
            SELECT l FROM Laboratory l WHERE l.labId = :labId AND l.verificationStatus = :status
            AND EXISTS (SELECT u.userId FROM User u JOIN u.roles r WHERE u.userId = l.ownerId
                AND u.status = 'ACTIVE' AND r.roleName = 'LABORATORY')
            """)
    Optional<Laboratory> findByLabIdAndVerificationStatus(@Param("labId") Long labId,
            @Param("status") VerificationStatus verificationStatus);


    // Search verified laboratories by name

    @Query("""
            SELECT l FROM Laboratory l WHERE l.verificationStatus = :status
            AND LOWER(l.labName) LIKE LOWER(CONCAT('%', :labName, '%'))
            AND EXISTS (SELECT u.userId FROM User u JOIN u.roles r WHERE u.userId = l.ownerId
                AND u.status = 'ACTIVE' AND r.roleName = 'LABORATORY')
            """)
    Page<Laboratory> findByLabNameContainingIgnoreCaseAndVerificationStatus(@Param("labName") String labName,
            @Param("status") VerificationStatus verificationStatus, Pageable pageable);


    // Count laboratories by verification status

    long countByVerificationStatus(
            VerificationStatus verificationStatus);

}
