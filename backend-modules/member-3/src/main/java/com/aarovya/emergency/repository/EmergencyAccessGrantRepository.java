package com.aarovya.emergency.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.emergency.entity.EmergencyAccessGrant;

public interface EmergencyAccessGrantRepository extends JpaRepository<EmergencyAccessGrant, Long> {

    @Query("select g.requestId from EmergencyAccessGrant g where g.grantId = :grantId")
    Optional<Long> findRequestIdByGrantId(@Param("grantId") Long grantId);

    @Query("select g from EmergencyAccessGrant g where g.revokedAt is null and g.requestId in "
            + "(select r.requestId from EmergencyAccessRequest r where r.qrId = :qrId)")
    List<EmergencyAccessGrant> findUnrevokedByQrId(@Param("qrId") Long qrId);
}
