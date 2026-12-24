
package com.aarovya.medication.repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.medication.entity.DoseReport;
import com.aarovya.medication.enums.DoseStatus;

@Repository
public interface DoseReportRepository
        extends JpaRepository<DoseReport, Long> {


    // Find dose reports of a medication schedule

    Page<DoseReport>
        findBySchedule_ScheduleIdOrderByScheduledAtDesc(
            Long scheduleId,
            Pageable pageable);


    // Find schedule dose reports by status

    Page<DoseReport>
        findBySchedule_ScheduleIdAndDoseStatusOrderByScheduledAtDesc(
            Long scheduleId,
            DoseStatus doseStatus,
            Pageable pageable);


    // Find dose reports belonging to a medication

    Page<DoseReport>
        findBySchedule_Medication_MedicationIdOrderByScheduledAtDesc(
            Long medicationId,
            Pageable pageable);


    // Find all dose reports belonging to a patient

    Page<DoseReport>
        findBySchedule_Medication_PatientIdOrderByScheduledAtDesc(
            Long patientId,
            Pageable pageable);


    // Find patient dose reports by status

    Page<DoseReport>
        findBySchedule_Medication_PatientIdAndDoseStatusOrderByScheduledAtDesc(
            Long patientId,
            DoseStatus doseStatus,
            Pageable pageable);


    // Find dose report belonging to a patient

    Optional<DoseReport>
        findByDoseReportIdAndSchedule_Medication_PatientId(
            Long doseReportId,
            Long patientId);


    // Find dose report for a specific scheduled dose

    Optional<DoseReport>
        findBySchedule_ScheduleIdAndScheduledAt(
            Long scheduleId,
            OffsetDateTime scheduledAt);

    @Query("""
        SELECT d FROM DoseReport d
        WHERE d.schedule.scheduleId IN :scheduleIds
          AND d.scheduledAt >= :startTime
          AND d.scheduledAt < :endTime
        """)
    List<DoseReport> findReportsForSchedulesBetween(
            @Param("scheduleIds") List<Long> scheduleIds,
            @Param("startTime") OffsetDateTime startTime,
            @Param("endTime") OffsetDateTime endTime);

    // Prevent duplicate dose reporting

    boolean existsBySchedule_ScheduleIdAndScheduledAt(
            Long scheduleId,
            OffsetDateTime scheduledAt);


    // Find reports submitted by a user

    Page<DoseReport>
        findByReportedByOrderByReportedAtDesc(
            Long reportedBy,
            Pageable pageable);


    // Find patient dose reports within a date range

    @Query("""
        SELECT d
        FROM DoseReport d
        WHERE d.schedule.medication.patientId = :patientId
          AND d.scheduledAt >= :startTime
          AND d.scheduledAt < :endTime
        ORDER BY d.scheduledAt ASC, d.doseReportId ASC
        """)
    Page<DoseReport> findPatientDoseReportsBetween(

            @Param("patientId")
            Long patientId,

            @Param("startTime")
            OffsetDateTime startTime,

            @Param("endTime")
            OffsetDateTime endTime,

            Pageable pageable);


    // Count patient dose reports by status

    long countBySchedule_Medication_PatientIdAndDoseStatus(
            Long patientId,
            DoseStatus doseStatus);


    // Count patient dose reports by status and date range

    @Query("""
        SELECT COUNT(d)
        FROM DoseReport d
        WHERE d.schedule.medication.patientId = :patientId
          AND d.doseStatus = :doseStatus
          AND d.scheduledAt >= :startTime
          AND d.scheduledAt < :endTime
        """)
    long countPatientDoseReportsBetween(

            @Param("patientId")
            Long patientId,

            @Param("doseStatus")
            DoseStatus doseStatus,

            @Param("startTime")
            OffsetDateTime startTime,

            @Param("endTime")
            OffsetDateTime endTime);

}
