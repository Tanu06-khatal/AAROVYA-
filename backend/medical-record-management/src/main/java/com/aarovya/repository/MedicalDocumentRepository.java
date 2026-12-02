package com.aarovya.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.MedicalDocument;

@Repository
public interface MedicalDocumentRepository extends JpaRepository<MedicalDocument, Long> {

	List<MedicalDocument> findByMedicalRecord_MedicalRecordId(Long recordId);

	List<MedicalDocument> findByMedicalRecord_MedicalRecordIdAndMedicalRecord_StatusNot(Long recordId, String status);
}