
package com.aarovya.doctor.repository;

import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.doctor.entity.DoctorAvailability;
import com.aarovya.doctor.enums.AvailabilityStatus;
import com.aarovya.doctor.enums.ConsultationMode;
import com.aarovya.doctor.enums.VerificationStatus;

import jakarta.persistence.LockModeType;


@Repository
public interface DoctorAvailabilityRepository
        extends JpaRepository<DoctorAvailability, Long> {


    // ==========================================
    // 1. FIND ALL AVAILABILITY SLOTS OF A DOCTOR
    // ==========================================

    Page<DoctorAvailability>
        findByDoctor_DoctorIdOrderByStartTimeAsc(
            Long doctorId,
            Pageable pageable);


    // ==========================================
    // 2. FIND AVAILABILITY BY DOCTOR AND STATUS
    // ==========================================

    List<DoctorAvailability>
        findByDoctor_DoctorIdAndStatusOrderByStartTimeAsc(
            Long doctorId,
            AvailabilityStatus status);


    // ==========================================
    // 3. FIND AVAILABILITY BELONGING TO A DOCTOR
    // ==========================================

    Optional<DoctorAvailability>
        findByAvailabilityIdAndDoctor_DoctorId(
            Long availabilityId,
            Long doctorId);


    // ==========================================
    // 4. FIND UPCOMING VERIFIED DOCTOR AVAILABILITY
    // ==========================================

    @Query("""
        SELECT a
        FROM DoctorAvailability a
        WHERE a.doctor.doctorId = :doctorId
          AND a.doctor.verificationStatus = :verificationStatus
          AND a.status = :status
          AND a.startTime >= :currentTime
        ORDER BY a.startTime ASC
        """)
    Page<DoctorAvailability> findUpcomingAvailability(

            @Param("doctorId")
            Long doctorId,

            @Param("verificationStatus")
            VerificationStatus verificationStatus,

            @Param("status")
            AvailabilityStatus status,

            @Param("currentTime")
            OffsetDateTime currentTime,

            Pageable pageable);


    // ==========================================
    // 5. FIND AVAILABILITY BY CONSULTATION MODE
    // ==========================================

    @Query("""
        SELECT a
        FROM DoctorAvailability a
        WHERE a.doctor.doctorId = :doctorId
          AND a.doctor.verificationStatus = :verificationStatus
          AND a.status = :status
          AND a.consultationMode = :consultationMode
          AND a.startTime >= :currentTime
        ORDER BY a.startTime ASC
        """)
    Page<DoctorAvailability> findUpcomingAvailabilityByMode(

            @Param("doctorId")
            Long doctorId,

            @Param("verificationStatus")
            VerificationStatus verificationStatus,

            @Param("status")
            AvailabilityStatus status,

            @Param("consultationMode")
            ConsultationMode consultationMode,

            @Param("currentTime")
            OffsetDateTime currentTime,

            Pageable pageable);


    // ==========================================
    // 6. CHECK OVERLAPPING AVAILABILITY SLOTS
    // ==========================================

    @Query("""
        SELECT COUNT(a)
        FROM DoctorAvailability a
        WHERE a.doctor.doctorId = :doctorId
          AND a.status IN :statuses
          AND a.startTime < :endTime
          AND a.endTime > :startTime
        """)
    long countOverlappingAvailability(

            @Param("doctorId")
            Long doctorId,

            @Param("statuses")
            Collection<AvailabilityStatus> statuses,

            @Param("startTime")
            OffsetDateTime startTime,

            @Param("endTime")
            OffsetDateTime endTime);


    // ==========================================
    // 7. LOCK AVAILABILITY DURING BOOKING
    // ==========================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT a
        FROM DoctorAvailability a
        WHERE a.availabilityId = :availabilityId
        """)
    Optional<DoctorAvailability> findByIdForUpdate(

            @Param("availabilityId")
            Long availabilityId);


    // ==========================================
    // 8. COUNT AVAILABILITY BY DOCTOR AND STATUS
    // ==========================================

    long countByDoctor_DoctorIdAndStatus(
            Long doctorId,
            AvailabilityStatus status);


    // ==========================================
    // 9. FIND FUTURE AVAILABLE SLOTS
    // ==========================================

    Page<DoctorAvailability>
        findByDoctor_DoctorIdAndStatusAndStartTimeAfter(
            Long doctorId,
            AvailabilityStatus status,
            OffsetDateTime startTime,
            Pageable pageable);


    // ==========================================
    // 10. COUNT ACTIVE OVERLAPPING SLOTS
    // ==========================================

    @Query("""
        SELECT COUNT(a)
        FROM DoctorAvailability a
        WHERE a.doctor.doctorId = :doctorId
          AND a.status <> :cancelledStatus
          AND a.startTime < :endTime
          AND a.endTime > :startTime
        """)
    long countActiveOverlappingSlots(

            @Param("doctorId")
            Long doctorId,

            @Param("startTime")
            OffsetDateTime startTime,

            @Param("endTime")
            OffsetDateTime endTime,

            @Param("cancelledStatus")
            AvailabilityStatus cancelledStatus);

}
