
package com.aarovya.doctor.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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

    @Query("""
            SELECT d FROM DoctorProfile d WHERE d.doctorId = :doctorId AND d.verificationStatus = :status
            AND EXISTS (SELECT u.userId FROM User u JOIN u.roles r WHERE u.userId = d.userId
                AND u.status = 'ACTIVE' AND r.roleName = 'DOCTOR')
            """)
    Optional<DoctorProfile> findByDoctorIdAndVerificationStatus(@Param("doctorId") Long doctorId,
            @Param("status") VerificationStatus verificationStatus);


    // Find doctors using verification status

    @Query("""
            SELECT d FROM DoctorProfile d WHERE d.verificationStatus = :status
            AND EXISTS (SELECT u.userId FROM User u JOIN u.roles r WHERE u.userId = d.userId
                AND u.status = 'ACTIVE' AND r.roleName = 'DOCTOR')
            """)
    Page<DoctorProfile> findByVerificationStatus(@Param("status") VerificationStatus verificationStatus,
            Pageable pageable);


    // Search doctors using specialization and status

    @Query("""
            SELECT d FROM DoctorProfile d WHERE d.verificationStatus = :status
            AND LOWER(d.specialization) LIKE LOWER(CONCAT('%', :specialization, '%'))
            AND EXISTS (SELECT u.userId FROM User u JOIN u.roles r WHERE u.userId = d.userId
                AND u.status = 'ACTIVE' AND r.roleName = 'DOCTOR')
            """)
    Page<DoctorProfile> findBySpecializationContainingIgnoreCaseAndVerificationStatus(
            @Param("specialization") String specialization, @Param("status") VerificationStatus verificationStatus,
            Pageable pageable);


    // Count doctors using verification status

    long countByVerificationStatus(
            VerificationStatus verificationStatus);

}
