
package com.aarovya.lab.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.lab.entity.LabTest;
import com.aarovya.lab.enums.LabTestStatus;
import com.aarovya.lab.enums.VerificationStatus;

@Repository
public interface LabTestRepository
        extends JpaRepository<LabTest, Long> {


    // Find all tests belonging to a laboratory

    Page<LabTest> findByLaboratory_LabId(
            Long labId,
            Pageable pageable);


    // Find laboratory tests by status

    Page<LabTest> findByLaboratory_LabIdAndStatus(
            Long labId,
            LabTestStatus status,
            Pageable pageable);


    // Find test belonging to a laboratory

    Optional<LabTest> findByTestIdAndLaboratory_LabId(
            Long testId,
            Long labId);


    // Find eligible test by ID and laboratory verification

    Optional<LabTest>
        findByTestIdAndStatusAndLaboratory_VerificationStatus(
            Long testId,
            LabTestStatus status,
            VerificationStatus verificationStatus);


    // Find active tests of a verified laboratory

    Page<LabTest>
        findByLaboratory_LabIdAndStatusAndLaboratory_VerificationStatus(
            Long labId,
            LabTestStatus status,
            VerificationStatus verificationStatus,
            Pageable pageable);


    // Search eligible tests by name

    Page<LabTest>
        findByLaboratory_LabIdAndTestNameContainingIgnoreCaseAndStatusAndLaboratory_VerificationStatus(
            Long labId,
            String testName,
            LabTestStatus status,
            VerificationStatus verificationStatus,
            Pageable pageable);


    // Count laboratory tests by status

    long countByLaboratory_LabIdAndStatus(
            Long labId,
            LabTestStatus status);

}
