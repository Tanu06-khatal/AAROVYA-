
package com.aarovya.consultation.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.consultation.entity.Prescription;
import com.aarovya.consultation.enums.PrescriptionStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface PrescriptionRepository
        extends JpaRepository<Prescription, Long> {


    // Find prescriptions belonging to a consultation

    Page<Prescription>
        findByConsultation_ConsultationIdOrderByIssuedAtDesc(
            Long consultationId,
            Pageable pageable);


    // Find consultation prescriptions by status

    Page<Prescription>
        findByConsultation_ConsultationIdAndStatusOrderByIssuedAtDesc(
            Long consultationId,
            PrescriptionStatus status,
            Pageable pageable);


    // Find prescriptions created by a doctor

    Page<Prescription>
        findByDoctor_DoctorIdOrderByIssuedAtDesc(
            Long doctorId,
            Pageable pageable);


    // Find doctor prescriptions by status

    Page<Prescription>
        findByDoctor_DoctorIdAndStatusOrderByIssuedAtDesc(
            Long doctorId,
            PrescriptionStatus status,
            Pageable pageable);


    // Find patient prescriptions by status

    Page<Prescription>
        findByConsultation_Appointment_PatientIdAndStatusOrderByIssuedAtDesc(
            Long patientId,
            PrescriptionStatus status,
            Pageable pageable);


    // Find prescription belonging to a consultation

    Optional<Prescription>
        findByPrescriptionIdAndConsultation_ConsultationId(
            Long prescriptionId,
            Long consultationId);


    // Find prescription belonging to a doctor

    Optional<Prescription>
        findByPrescriptionIdAndDoctor_DoctorId(
            Long prescriptionId,
            Long doctorId);


    // Find patient prescription by ID and status

    Optional<Prescription>
        findByPrescriptionIdAndConsultation_Appointment_PatientIdAndStatus(
            Long prescriptionId,
            Long patientId,
            PrescriptionStatus status);


    // Find direct revisions of a prescription

    List<Prescription>
        findByPreviousPrescription_PrescriptionIdOrderByIssuedAtAsc(
            Long previousPrescriptionId);


    // Check whether a prescription has a revision

    boolean existsByPreviousPrescription_PrescriptionId(
            Long previousPrescriptionId);


    // Find latest issued prescription of a consultation

    Optional<Prescription>
        findFirstByConsultation_ConsultationIdAndStatusOrderByIssuedAtDescPrescriptionIdDesc(
            Long consultationId,
            PrescriptionStatus status);


    // Count prescriptions by consultation and status

    long countByConsultation_ConsultationIdAndStatus(
            Long consultationId,
            PrescriptionStatus status);


    // Count prescriptions by doctor and status

    long countByDoctor_DoctorIdAndStatus(
            Long doctorId,
            PrescriptionStatus status);


    // Lock prescription during issuance or modification

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p
        FROM Prescription p
        WHERE p.prescriptionId = :prescriptionId
        """)
    Optional<Prescription> findByIdForUpdate(

            @Param("prescriptionId")
            Long prescriptionId);

}
