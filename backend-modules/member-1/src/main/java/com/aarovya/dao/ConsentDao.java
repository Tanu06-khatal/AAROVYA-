package com.aarovya.dao;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.entities.Consent;

import jakarta.persistence.LockModeType;

public interface ConsentDao extends JpaRepository<Consent, Long> {

	List<Consent> findByPatientProfile_PatientProfileId(Long patientProfileId);

	List<Consent> findByRecipient_UserId(Long recipientId);

	List<Consent> findByRecordId(Long recordId);

	List<Consent> findByPatientProfile_PatientProfileIdAndRecordIdAndRecipient_UserIdAndStatusAndRevokedAtIsNullAndExpiresAtGreaterThan(
			Long patientProfileId, Long recordId, Long recipientId, String status, OffsetDateTime currentTime);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT c FROM Consent c WHERE c.consentId = :consentId")
	Optional<Consent> findByConsentIdForUpdate(@Param("consentId") Long consentId);
}