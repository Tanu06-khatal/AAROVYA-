
package com.aarovya.medication.repository;

import java.time.LocalDate;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.medication.entity.Medication;
import com.aarovya.medication.enums.MedicationSource;
import com.aarovya.medication.enums.MedicationStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface MedicationRepository
        extends JpaRepository<Medication, Long> {


    // Find all medications of a patient

    Page<Medication> findByPatientIdOrderByCreatedAtDesc(
            Long patientId,
            Pageable pageable);


    // Find patient medications by status

    Page<Medication>
        findByPatientIdAndStatusOrderByCreatedAtDesc(
            Long patientId,
            MedicationStatus status,
            Pageable pageable);


    // Find patient medications by source

    Page<Medication>
        findByPatientIdAndSourceOrderByCreatedAtDesc(
            Long patientId,
            MedicationSource source,
            Pageable pageable);


    // Find medication belonging to a patient

    Optional<Medication>
        findByMedicationIdAndPatientId(
            Long medicationId,
            Long patientId);


    // Find medications linked to a prescription item

    Page<Medication>
        findByPrescriptionItem_ItemId(
            Long itemId,
            Pageable pageable);


    // Check whether a patient has an active
    // medication linked to a prescription item

    boolean
        existsByPatientIdAndPrescriptionItem_ItemIdAndStatus(
            Long patientId,
            Long itemId,
            MedicationStatus status);


    // Search patient medications by medicine name

    Page<Medication>
        findByPatientIdAndMedicineNameContainingIgnoreCase(
            Long patientId,
            String medicineName,
            Pageable pageable);


    // Find medications effective on a selected date

    @Query("""
        SELECT m
        FROM Medication m
        WHERE m.patientId = :patientId
          AND m.status = :status
          AND m.startDate <= :selectedDate
          AND (
                m.endDate IS NULL
                OR m.endDate >= :selectedDate
              )
        ORDER BY m.createdAt DESC
        """)
    Page<Medication> findEffectiveMedications(

            @Param("patientId")
            Long patientId,

            @Param("status")
            MedicationStatus status,

            @Param("selectedDate")
            LocalDate selectedDate,

            Pageable pageable);


    // Count patient medications by status

    long countByPatientIdAndStatus(
            Long patientId,
            MedicationStatus status);


    // Lock medication during transactional updates

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT m
        FROM Medication m
        WHERE m.medicationId = :medicationId
        """)
    Optional<Medication> findByIdForUpdate(

            @Param("medicationId")
            Long medicationId);

}
