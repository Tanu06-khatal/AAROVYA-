
package com.aarovya.lab.repository;

import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.lab.entity.LabBooking;
import com.aarovya.lab.enums.LabBookingStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface LabBookingRepository
        extends JpaRepository<LabBooking, Long> {


    // Find all laboratory bookings of a patient

    Page<LabBooking> findByPatientIdOrderByCreatedAtDesc(
            Long patientId,
            Pageable pageable);


    // Find patient bookings by status

    Page<LabBooking>
        findByPatientIdAndStatusOrderByCreatedAtDesc(
            Long patientId,
            LabBookingStatus status,
            Pageable pageable);


    // Find booking belonging to a patient

    Optional<LabBooking> findByBookingIdAndPatientId(
            Long bookingId,
            Long patientId);


    // Find all bookings of a laboratory

    Page<LabBooking>
        findByLabTest_Laboratory_LabIdOrderByCreatedAtDesc(
            Long labId,
            Pageable pageable);


    // Find laboratory bookings by status

    Page<LabBooking>
        findByLabTest_Laboratory_LabIdAndStatusOrderByCreatedAtDesc(
            Long labId,
            LabBookingStatus status,
            Pageable pageable);


    // Find booking belonging to a laboratory

    Optional<LabBooking>
        findByBookingIdAndLabTest_Laboratory_LabId(
            Long bookingId,
            Long labId);


    // Find bookings associated with a laboratory test

    Page<LabBooking>
        findByLabTest_TestIdOrderByCreatedAtDesc(
            Long testId,
            Pageable pageable);


    // Find upcoming laboratory bookings of a patient

    @Query("""
        SELECT b
        FROM LabBooking b
        WHERE b.patientId = :patientId
          AND b.status IN :statuses
          AND b.bookingTime >= :currentTime
        ORDER BY b.bookingTime ASC
        """)
    Page<LabBooking> findUpcomingPatientBookings(

            @Param("patientId")
            Long patientId,

            @Param("statuses")
            Collection<LabBookingStatus> statuses,

            @Param("currentTime")
            OffsetDateTime currentTime,

            Pageable pageable);


    // Find laboratory bookings within a date range

    @Query("""
        SELECT b
        FROM LabBooking b
        WHERE b.labTest.laboratory.labId = :labId
          AND b.bookingTime >= :startTime
          AND b.bookingTime < :endTime
        ORDER BY b.bookingTime ASC
        """)
    Page<LabBooking> findLaboratoryBookingsBetween(

            @Param("labId")
            Long labId,

            @Param("startTime")
            OffsetDateTime startTime,

            @Param("endTime")
            OffsetDateTime endTime,

            Pageable pageable);


    // Count patient bookings by status

    long countByPatientIdAndStatus(
            Long patientId,
            LabBookingStatus status);


    // Count laboratory bookings by status

    long countByLabTest_Laboratory_LabIdAndStatus(
            Long labId,
            LabBookingStatus status);


    // Lock booking during transactional updates

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT b
        FROM LabBooking b
        WHERE b.bookingId = :bookingId
        """)
    Optional<LabBooking> findByIdForUpdate(

            @Param("bookingId")
            Long bookingId);

}
