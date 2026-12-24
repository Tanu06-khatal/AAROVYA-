
package com.aarovya.medication.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.medication.entity.MedicationSchedule;
import com.aarovya.medication.enums.MedicationStatus;
import com.aarovya.medication.enums.ScheduleStatus;

import jakarta.persistence.LockModeType;


@Repository
public interface MedicationScheduleRepository
        extends JpaRepository<MedicationSchedule, Long> {


    // Find all schedules of a medication

    List<MedicationSchedule>
        findByMedication_MedicationIdOrderByDoseTimeAsc(
            Long medicationId);


    // Find medication schedules by status

    List<MedicationSchedule>
        findByMedication_MedicationIdAndStatusOrderByDoseTimeAsc(
            Long medicationId,
            ScheduleStatus status);


    // Find schedules belonging to a patient

    Page<MedicationSchedule>
        findByMedication_PatientIdAndStatusOrderByDoseTimeAsc(
            Long patientId,
            ScheduleStatus status,
            Pageable pageable);


    // Find schedule belonging to a medication

    Optional<MedicationSchedule>
        findByScheduleIdAndMedication_MedicationId(
            Long scheduleId,
            Long medicationId);


    // Find schedule belonging to a patient

    Optional<MedicationSchedule>
        findByScheduleIdAndMedication_PatientId(
            Long scheduleId,
            Long patientId);


    // Find direct revisions of a schedule

    List<MedicationSchedule>
        findByPreviousSchedule_ScheduleIdOrderByEffectiveFromAsc(
            Long previousScheduleId);


    // Check whether schedule has a revision

    boolean existsByPreviousSchedule_ScheduleId(
            Long previousScheduleId);


    // Find schedules effective on a selected date

    @Query("""
        SELECT s
        FROM MedicationSchedule s
        WHERE s.medication.patientId = :patientId
          AND s.medication.status = :medicationStatus
          AND s.status = :scheduleStatus
          AND s.medication.startDate <= :selectedDate
          AND (
                s.medication.endDate IS NULL
                OR s.medication.endDate >= :selectedDate
              )
          AND s.effectiveFrom <= :selectedDate
          AND (
                s.effectiveUntil IS NULL
                OR s.effectiveUntil >= :selectedDate
              )
        ORDER BY s.doseTime ASC, s.scheduleId ASC
        """)
    List<MedicationSchedule> findEffectivePatientSchedules(

            @Param("patientId")
            Long patientId,

            @Param("medicationStatus")
            MedicationStatus medicationStatus,

            @Param("scheduleStatus")
            ScheduleStatus scheduleStatus,

            @Param("selectedDate")
            LocalDate selectedDate);


    // Find overlapping schedules at the same dose time

    @Query("""
        SELECT COUNT(s)
        FROM MedicationSchedule s
        WHERE s.medication.medicationId = :medicationId
          AND s.status = :status
          AND s.doseTime = :doseTime
          AND s.timezone = :timezone
          AND (
                :effectiveUntil IS NULL
                OR s.effectiveFrom <= :effectiveUntil
              )
          AND (
                s.effectiveUntil IS NULL
                OR s.effectiveUntil >= :effectiveFrom
              )
        """)
    long countOverlappingSchedules(

            @Param("medicationId")
            Long medicationId,

            @Param("status")
            ScheduleStatus status,

            @Param("doseTime")
            LocalTime doseTime,

            @Param("timezone")
            String timezone,

            @Param("effectiveFrom")
            LocalDate effectiveFrom,

            @Param("effectiveUntil")
            LocalDate effectiveUntil);


    // Count medication schedules by status

    long countByMedication_MedicationIdAndStatus(
            Long medicationId,
            ScheduleStatus status);


    // Lock schedule during transactional updates

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT s
        FROM MedicationSchedule s
        WHERE s.scheduleId = :scheduleId
        """)
    Optional<MedicationSchedule> findByIdForUpdate(

            @Param("scheduleId")
            Long scheduleId);


    // ==========================================
    // REMINDER GENERATION QUERIES
    // ==========================================


    // Find candidate schedules using keyset pagination

    @Query("""
        SELECT s.scheduleId
        FROM MedicationSchedule s
        WHERE s.scheduleId > :afterId
          AND s.status = :scheduleStatus
          AND s.medication.status = :medicationStatus
          AND s.frequency = 'DAILY'
          AND s.effectiveFrom <= :windowEnd
          AND (
                s.effectiveUntil IS NULL
                OR s.effectiveUntil >= :windowStart
              )
          AND s.medication.startDate <= :windowEnd
          AND (
                s.medication.endDate IS NULL
                OR s.medication.endDate >= :windowStart
              )
        ORDER BY s.scheduleId ASC
        """)
    List<Long> findReminderCandidateScheduleIds(

            @Param("afterId")
            Long afterId,

            @Param("scheduleStatus")
            ScheduleStatus scheduleStatus,

            @Param("medicationStatus")
            MedicationStatus medicationStatus,

            @Param("windowStart")
            LocalDate windowStart,

            @Param("windowEnd")
            LocalDate windowEnd,

            Pageable pageable);


    // Resolve medication ID before acquiring locks

    @Query("""
        SELECT s.medication.medicationId
        FROM MedicationSchedule s
        WHERE s.scheduleId = :scheduleId
        """)
    Optional<Long> findMedicationIdByScheduleId(

            @Param("scheduleId")
            Long scheduleId);

}
