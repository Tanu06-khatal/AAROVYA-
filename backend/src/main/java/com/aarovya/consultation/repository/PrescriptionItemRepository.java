
package com.aarovya.consultation.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.consultation.entity.PrescriptionItem;
import com.aarovya.consultation.enums.PrescriptionStatus;

@Repository
public interface PrescriptionItemRepository
        extends JpaRepository<PrescriptionItem, Long> {


    // Find all medicine items of a prescription

    List<PrescriptionItem>
        findByPrescription_PrescriptionIdOrderByItemIdAsc(
            Long prescriptionId);


    // Find prescription items with pagination

    Page<PrescriptionItem>
        findByPrescription_PrescriptionIdOrderByItemIdAsc(
            Long prescriptionId,
            Pageable pageable);


    // Find item belonging to a prescription

    Optional<PrescriptionItem>
        findByItemIdAndPrescription_PrescriptionId(
            Long itemId,
            Long prescriptionId);


    // Find items of a prescription by prescription status

    List<PrescriptionItem>
        findByPrescription_PrescriptionIdAndPrescription_StatusOrderByItemIdAsc(
            Long prescriptionId,
            PrescriptionStatus status);


    // Find patient prescription item by status

    Optional<PrescriptionItem>
        findByItemIdAndPrescription_Consultation_Appointment_PatientIdAndPrescription_Status(
            Long itemId,
            Long patientId,
            PrescriptionStatus status);


    // Search medicines within a prescription

    List<PrescriptionItem>
        findByPrescription_PrescriptionIdAndMedicineNameContainingIgnoreCaseOrderByItemIdAsc(
            Long prescriptionId,
            String medicineName);


    // Check whether prescription contains medicine items

    boolean existsByPrescription_PrescriptionId(
            Long prescriptionId);


    // Count medicine items in a prescription

    long countByPrescription_PrescriptionId(
            Long prescriptionId);

}
