package com.aarovya.dao;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.PatientHistory;

@Repository
public interface PatientHistoryDao
        extends JpaRepository<PatientHistory, Long> {

    Page<PatientHistory>
        findByPatientProfile_PatientProfileIdOrderByCreatedAtDescHistoryIdDesc(
                Long patientProfileId,
                Pageable pageable);

    boolean existsByPreviousHistory_HistoryId(Long historyId);
}