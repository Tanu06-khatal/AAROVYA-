package com.aarovya.emergency.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.emergency.entity.EmergencyAccessRequest;

public interface EmergencyAccessRequestRepository extends JpaRepository<EmergencyAccessRequest, Long> {

    @Query("select r.qrId from EmergencyAccessRequest r where r.requestId = :requestId")
    Optional<Long> findQrIdByRequestId(@Param("requestId") Long requestId);
}
