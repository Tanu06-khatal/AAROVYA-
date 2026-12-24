package com.aarovya.lab.dto;

import com.aarovya.lab.entity.LabStaff;
import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;

public record LabStaffResponse(Long staffId, Long labId, Long userId, LabStaffRole role, LabStaffStatus status) {
    public static LabStaffResponse from(LabStaff staff) {
        return new LabStaffResponse(staff.getStaffId(), staff.getLaboratory().getLabId(), staff.getUserId(),
                staff.getStaffRole(), staff.getStatus());
    }
}
