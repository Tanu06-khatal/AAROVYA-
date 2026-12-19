
package com.aarovya.lab.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.lab.entity.LabStaff;
import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;

@Repository
public interface LabStaffRepository
        extends JpaRepository<LabStaff, Long> {


    // Find all staff members of a laboratory

    Page<LabStaff> findByLaboratory_LabId(
            Long labId,
            Pageable pageable);


    // Find laboratory staff by status

    Page<LabStaff>
        findByLaboratory_LabIdAndStatus(
            Long labId,
            LabStaffStatus status,
            Pageable pageable);


    // Find laboratory staff by role and status

    Page<LabStaff>
        findByLaboratory_LabIdAndStaffRoleAndStatus(
            Long labId,
            LabStaffRole staffRole,
            LabStaffStatus status,
            Pageable pageable);


    // Find laboratory membership of a user

    Optional<LabStaff>
        findByLaboratory_LabIdAndUserId(
            Long labId,
            Long userId);


    // Find active laboratory membership

    Optional<LabStaff>
        findByLaboratory_LabIdAndUserIdAndStatus(
            Long labId,
            Long userId,
            LabStaffStatus status);


    // Find laboratory memberships of a user

    Page<LabStaff> findByUserIdAndStatus(
            Long userId,
            LabStaffStatus status,
            Pageable pageable);


    // Check whether laboratory membership exists

    boolean existsByLaboratory_LabIdAndUserId(
            Long labId,
            Long userId);


    // Check active laboratory membership

    boolean existsByLaboratory_LabIdAndUserIdAndStatus(
            Long labId,
            Long userId,
            LabStaffStatus status);


    // Check laboratory staff role and status

    boolean
        existsByLaboratory_LabIdAndUserIdAndStaffRoleAndStatus(
            Long labId,
            Long userId,
            LabStaffRole staffRole,
            LabStaffStatus status);


    // Count laboratory staff by status

    long countByLaboratory_LabIdAndStatus(
            Long labId,
            LabStaffStatus status);

}
