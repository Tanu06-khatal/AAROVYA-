
package com.aarovya.consultation.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.consultation.entity.Consultation;
import com.aarovya.consultation.enums.ConsultationStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface ConsultationRepository
        extends JpaRepository<Consultation, Long> {


    // Find consultation using appointment ID

    Optional<Consultation> findByAppointment_AppointmentId(
            Long appointmentId);


    // Check whether consultation already exists

    boolean existsByAppointment_AppointmentId(
            Long appointmentId);


    // Find consultations belonging to a patient

    Page<Consultation>
        findByAppointment_PatientIdOrderByCreatedAtDesc(
            Long patientId,
            Pageable pageable);


    // Find patient consultations by status

    Page<Consultation>
        findByAppointment_PatientIdAndStatusOrderByCreatedAtDesc(
            Long patientId,
            ConsultationStatus status,
            Pageable pageable);


    // Find consultation belonging to a patient

    Optional<Consultation>
        findByConsultationIdAndAppointment_PatientId(
            Long consultationId,
            Long patientId);


    // Find consultations belonging to a doctor

    Page<Consultation>
        findByAppointment_Availability_Doctor_DoctorIdOrderByCreatedAtDesc(
            Long doctorId,
            Pageable pageable);


    // Find doctor consultations by status

    Page<Consultation>
        findByAppointment_Availability_Doctor_DoctorIdAndStatusOrderByCreatedAtDesc(
            Long doctorId,
            ConsultationStatus status,
            Pageable pageable);


    // Find consultation belonging to a doctor

    Optional<Consultation>
        findByConsultationIdAndAppointment_Availability_Doctor_DoctorId(
            Long consultationId,
            Long doctorId);


    // Count patient consultations by status

    long countByAppointment_PatientIdAndStatus(
            Long patientId,
            ConsultationStatus status);


    // Count doctor consultations by status

    long countByAppointment_Availability_Doctor_DoctorIdAndStatus(
            Long doctorId,
            ConsultationStatus status);


    // Lock consultation during transactional updates

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT c
        FROM Consultation c
        WHERE c.consultationId = :consultationId
        """)
    Optional<Consultation> findByIdForUpdate(

            @Param("consultationId")
            Long consultationId);

}
