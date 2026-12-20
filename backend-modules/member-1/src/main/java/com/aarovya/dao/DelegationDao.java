package com.aarovya.dao;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.Delegation;

@Repository
public interface DelegationDao extends JpaRepository<Delegation, Long> {

	List<Delegation> findByPatientProfile_PatientProfileId(Long patientProfileId);

	List<Delegation> findByDelegate_UserId(Long delegateId);

	List<Delegation> findByPatientProfile_PatientProfileIdAndDelegate_UserIdAndStatusAndRevokedAtIsNullAndValidFromLessThanEqualAndExpiresAtGreaterThan(
			Long patientProfileId, Long delegateId, String status, OffsetDateTime validFrom, OffsetDateTime expiresAt);
}