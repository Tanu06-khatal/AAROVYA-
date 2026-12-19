package com.aarovya.emergency.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.emergency.entity.EmergencyQrToken;
import com.aarovya.emergency.enums.EmergencyQrStatus;

public interface EmergencyQrTokenRepository extends JpaRepository<EmergencyQrToken, Long> {

    Optional<EmergencyQrToken> findByEmergencyProfileIdAndStatus(Long emergencyProfileId, EmergencyQrStatus status);

    Optional<EmergencyQrToken> findByTokenHash(String tokenHash);

    @Query("select q.qrId from EmergencyQrToken q where q.tokenHash = :tokenHash")
    Optional<Long> findQrIdByTokenHash(@Param("tokenHash") String tokenHash);

    @Query("select q.emergencyProfileId from EmergencyQrToken q where q.qrId = :qrId")
    Optional<Long> findProfileIdByQrId(@Param("qrId") Long qrId);
}
