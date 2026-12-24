
package com.aarovya.appointment.repository;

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

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.appointment.enums.AppointmentStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {


    boolean existsByPatientIdAndAvailability_Doctor_UserIdAndStatusIn(Long patientId, Long userId,
            Collection<AppointmentStatus> statuses);

    // Find all appointments of a patient

    Page<Appointment> findByPatientIdOrderByCreatedAtDesc(
            Long patientId,
            Pageable pageable);


    // Find patient appointments by status

    Page<Appointment>
        findByPatientIdAndStatusOrderByCreatedAtDesc(
            Long patientId,
            AppointmentStatus status,
            Pageable pageable);


    // Find appointment belonging to a patient

    Optional<Appointment>
        findByAppointmentIdAndPatientId(
            Long appointmentId,
            Long patientId);


    // Find all appointments of a doctor

    Page<Appointment>
        findByAvailability_Doctor_DoctorIdOrderByCreatedAtDesc(
            Long doctorId,
            Pageable pageable);


    // Find doctor appointments by status

    Page<Appointment>
        findByAvailability_Doctor_DoctorIdAndStatusOrderByCreatedAtDesc(
            Long doctorId,
            AppointmentStatus status,
            Pageable pageable);


    // Find appointment belonging to a doctor

    Optional<Appointment>
        findByAppointmentIdAndAvailability_Doctor_DoctorId(
            Long appointmentId,
            Long doctorId);


    // Check whether an active appointment exists
    // for a selected availability slot

    boolean existsByAvailability_AvailabilityIdAndStatusIn(
            Long availabilityId,
            Collection<AppointmentStatus> statuses);


    // Find active appointment for an availability slot

    Optional<Appointment>
        findByAvailability_AvailabilityIdAndStatusIn(
            Long availabilityId,
            Collection<AppointmentStatus> statuses);


    // Find upcoming appointments of a patient

    @Query("""
        SELECT a
        FROM Appointment a
        WHERE a.patientId = :patientId
          AND a.status IN :statuses
          AND a.availability.startTime >= :currentTime
        ORDER BY a.availability.startTime ASC
        """)
    Page<Appointment> findUpcomingPatientAppointments(

            @Param("patientId")
            Long patientId,

            @Param("statuses")
            Collection<AppointmentStatus> statuses,

            @Param("currentTime")
            OffsetDateTime currentTime,

            Pageable pageable);


    // Find upcoming appointments of a doctor

    @Query("""
        SELECT a
        FROM Appointment a
        WHERE a.availability.doctor.doctorId = :doctorId
          AND a.status IN :statuses
          AND a.availability.startTime >= :currentTime
        ORDER BY a.availability.startTime ASC
        """)
    Page<Appointment> findUpcomingDoctorAppointments(

            @Param("doctorId")
            Long doctorId,

            @Param("statuses")
            Collection<AppointmentStatus> statuses,

            @Param("currentTime")
            OffsetDateTime currentTime,

            Pageable pageable);


    // Find doctor appointments within a date range

    @Query("""
        SELECT a
        FROM Appointment a
        WHERE a.availability.doctor.doctorId = :doctorId
          AND a.availability.startTime >= :startTime
          AND a.availability.startTime < :endTime
        ORDER BY a.availability.startTime ASC
        """)
    Page<Appointment> findDoctorAppointmentsBetween(

            @Param("doctorId")
            Long doctorId,

            @Param("startTime")
            OffsetDateTime startTime,

            @Param("endTime")
            OffsetDateTime endTime,

            Pageable pageable);


    // Count patient appointments by status

    long countByPatientIdAndStatus(
            Long patientId,
            AppointmentStatus status);


    // Count doctor appointments by status

    long countByAvailability_Doctor_DoctorIdAndStatus(
            Long doctorId,
            AppointmentStatus status);


    // Lock appointment during transactional updates

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT a
        FROM Appointment a
        WHERE a.appointmentId = :appointmentId
        """)
    Optional<Appointment> findByIdForUpdate(

            @Param("appointmentId")
            Long appointmentId);

}
