package com.aarovya.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.EmergencyContact;

@Repository
public interface EmergencyContactDao
        extends JpaRepository<EmergencyContact, Long> {

    List<EmergencyContact>
        findByPatientProfile_PatientProfileIdOrderByPriorityAscContactIdAsc(
                Long patientProfileId);
}