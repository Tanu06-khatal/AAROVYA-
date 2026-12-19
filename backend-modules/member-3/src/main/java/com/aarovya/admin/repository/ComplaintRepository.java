package com.aarovya.admin.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.aarovya.admin.entity.Complaint;
import com.aarovya.admin.enums.ComplaintStatus;

import jakarta.persistence.LockModeType;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    Page<Complaint> findByUserIdOrderByCreatedAtDescComplaintIdDesc(Long userId, Pageable pageable);

    Slice<Complaint> findAllByOrderByCreatedAtDescComplaintIdDesc(Pageable pageable);

    Slice<Complaint> findByStatusOrderByCreatedAtDescComplaintIdDesc(ComplaintStatus status, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Complaint c where c.complaintId = :id")
    Optional<Complaint> findByIdForUpdate(@Param("id") Long id);
}
