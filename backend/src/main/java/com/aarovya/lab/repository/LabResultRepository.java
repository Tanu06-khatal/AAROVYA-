
package com.aarovya.lab.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.lab.entity.LabResult;
import com.aarovya.lab.enums.LabResultStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface LabResultRepository
        extends JpaRepository<LabResult, Long> {


    // Find results belonging to a booking

    Page<LabResult>
        findByBooking_BookingIdOrderByCreatedAtDesc(
            Long bookingId,
            Pageable pageable);


    // Find booking results by status

    Page<LabResult>
        findByBooking_BookingIdAndStatusOrderByCreatedAtDesc(
            Long bookingId,
            LabResultStatus status,
            Pageable pageable);


    // Find result belonging to a booking

    Optional<LabResult>
        findByResultIdAndBooking_BookingId(
            Long resultId,
            Long bookingId);


    // Find all results belonging to a laboratory

    Page<LabResult>
        findByBooking_LabTest_Laboratory_LabIdOrderByCreatedAtDesc(
            Long labId,
            Pageable pageable);


    // Find laboratory results by status

    Page<LabResult>
        findByBooking_LabTest_Laboratory_LabIdAndStatusOrderByCreatedAtDesc(
            Long labId,
            LabResultStatus status,
            Pageable pageable);


    // Find result belonging to a laboratory

    Optional<LabResult>
        findByResultIdAndBooking_LabTest_Laboratory_LabId(
            Long resultId,
            Long labId);


    // Find patient results by status

    Page<LabResult>
        findByBooking_PatientIdAndStatusOrderByPublishedAtDesc(
            Long patientId,
            LabResultStatus status,
            Pageable pageable);


    // Find patient result by ID and status

    Optional<LabResult>
        findByResultIdAndBooking_PatientIdAndStatus(
            Long resultId,
            Long patientId,
            LabResultStatus status);


    // Find results created by a staff member

    Page<LabResult>
        findByCreatedByOrderByCreatedAtDesc(
            Long createdBy,
            Pageable pageable);


    // Find results validated by a staff member

    Page<LabResult>
        findByValidatedByOrderByValidatedAtDesc(
            Long validatedBy,
            Pageable pageable);


    // Find direct revisions of a laboratory result

    List<LabResult>
        findByPreviousResult_ResultIdOrderByCreatedAtAsc(
            Long previousResultId);


    // Check whether a result has a revision

    boolean existsByPreviousResult_ResultId(
            Long previousResultId);


    // Find results linked to a medical record version

    List<LabResult> findByRecordVersionId(
            Long recordVersionId);


    // Find latest result of a booking by status

    Optional<LabResult>
        findFirstByBooking_BookingIdAndStatusOrderByCreatedAtDescResultIdDesc(
            Long bookingId,
            LabResultStatus status);


    // Count booking results by status

    long countByBooking_BookingIdAndStatus(
            Long bookingId,
            LabResultStatus status);


    // Count laboratory results by status

    long countByBooking_LabTest_Laboratory_LabIdAndStatus(
            Long labId,
            LabResultStatus status);


    // Lock result during validation or publication

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT r
        FROM LabResult r
        WHERE r.resultId = :resultId
        """)
    Optional<LabResult> findByIdForUpdate(

            @Param("resultId")
            Long resultId);

}
