
package com.aarovya.lab.entity;

import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "\"labStaff\"",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"lab_id", "user_id"})
    }
)
public class LabStaff {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "staff_id")
    private Long staffId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lab_id", nullable = false)
    private Laboratory laboratory;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "staff_role", nullable = false,
            length = 30)
    private LabStaffRole staffRole;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private LabStaffStatus status = LabStaffStatus.ACTIVE;


    // Default constructor

    public LabStaff() {

    }


    // Parameterized constructor

    public LabStaff(Laboratory laboratory,
                    Long userId,
                    LabStaffRole staffRole) {

        this.laboratory = laboratory;
        this.userId = userId;
        this.staffRole = staffRole;
        this.status = LabStaffStatus.ACTIVE;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (status == null) {
            status = LabStaffStatus.ACTIVE;
        }

    }


    // Getters and setters

    public Long getStaffId() {
        return staffId;
    }

    public void setStaffId(Long staffId) {
        this.staffId = staffId;
    }

    public Laboratory getLaboratory() {
        return laboratory;
    }

    public void setLaboratory(Laboratory laboratory) {
        this.laboratory = laboratory;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public LabStaffRole getStaffRole() {
        return staffRole;
    }

    public void setStaffRole(LabStaffRole staffRole) {
        this.staffRole = staffRole;
    }

    public LabStaffStatus getStatus() {
        return status;
    }

    public void setStatus(LabStaffStatus status) {
        this.status = status;
    }

}
