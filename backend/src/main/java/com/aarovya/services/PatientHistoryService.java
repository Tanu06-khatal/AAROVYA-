package com.aarovya.services;

import org.springframework.data.domain.Page;

import com.aarovya.dto.PatientHistoryRequest;
import com.aarovya.dto.PatientHistoryResponse;

public interface PatientHistoryService {

    Page<PatientHistoryResponse> getPatientHistory(
            Long patientProfileId,
            Long userId,
            int page,
            int size);

    PatientHistoryResponse addPatientHistory(
            Long patientProfileId,
            Long userId,
            PatientHistoryRequest request);

    PatientHistoryResponse correctPatientHistory(
            Long historyId,
            Long userId,
            PatientHistoryRequest request);
}