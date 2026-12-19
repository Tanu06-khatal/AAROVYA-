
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

import com.aarovya.lab.entity.Specimen;
import com.aarovya.lab.enums.SpecimenStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface SpecimenRepository
        extends JpaRepository<Specimen, Long> {


    // Find specimens associated with a booking

    List<Specimen>
        findByBooking_BookingIdOrderByCollectedAtAsc(
            Long bookingId);


    // Find booking specimens with pagination

    Page<Specimen>
        findByBooking_BookingIdOrderByCollectedAtDesc(
            Long bookingId,
            Pageable pageable);


    // Find booking specimens by status

    List<Specimen>
        findByBooking_BookingIdAndStatus(
            Long bookingId,
            SpecimenStatus status);


    // Find specimen using unique specimen code

    Optional<Specimen> findBySpecimenCode(
            String specimenCode);


    // Check whether specimen code exists

    boolean existsBySpecimenCode(
            String specimenCode);


    // Find specimen belonging to a booking

    Optional<Specimen>
        findBySpecimenIdAndBooking_BookingId(
            Long specimenId,
            Long bookingId);


    // Find specimens belonging to a laboratory

    Page<Specimen>
        findByBooking_LabTest_Laboratory_LabIdOrderByCollectedAtDesc(
            Long labId,
            Pageable pageable);


    // Find laboratory specimens by status

    Page<Specimen>
        findByBooking_LabTest_Laboratory_LabIdAndStatusOrderByCollectedAtDesc(
            Long labId,
            SpecimenStatus status,
            Pageable pageable);


    // Find specimens collected by a staff member

    Page<Specimen>
        findByCollectedByOrderByCollectedAtDesc(
            Long collectedBy,
            Pageable pageable);


    // Check whether booking contains specimens

    boolean existsByBooking_BookingId(
            Long bookingId);


    // Count booking specimens by status

    long countByBooking_BookingIdAndStatus(
            Long bookingId,
            SpecimenStatus status);


    // Lock specimen during transactional updates

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT s
        FROM Specimen s
        WHERE s.specimenId = :specimenId
        """)
    Optional<Specimen> findByIdForUpdate(

            @Param("specimenId")
            Long specimenId);

}
