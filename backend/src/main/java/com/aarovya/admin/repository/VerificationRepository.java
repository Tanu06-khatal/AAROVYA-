package com.aarovya.admin.repository;

import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.admin.entity.Verification;
import com.aarovya.admin.enums.VerificationStatus;

import jakarta.persistence.LockModeType;

public interface VerificationRepository extends JpaRepository<Verification, Long> {

    Slice<Verification> findAllByOrderByCreatedAtDescVerificationIdDesc(Pageable pageable);

    Slice<Verification> findByStatusOrderByCreatedAtDescVerificationIdDesc(VerificationStatus status, Pageable pageable);

    Optional<Verification> findByDoctorIdAndStatus(Long doctorId, VerificationStatus status);
    Optional<Verification> findByLabIdAndStatus(Long labId, VerificationStatus status);
    boolean existsByDoctorIdAndStatus(Long doctorId, VerificationStatus status);

    boolean existsByLabIdAndStatus(Long labId, VerificationStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from Verification v where v.verificationId = :id")
    Optional<Verification> findByIdForUpdate(@Param("id") Long id);
}
