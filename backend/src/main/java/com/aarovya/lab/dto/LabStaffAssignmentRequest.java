package com.aarovya.lab.dto;

import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;
import jakarta.validation.constraints.NotNull;

public record LabStaffAssignmentRequest(@NotNull LabStaffRole role, @NotNull LabStaffStatus status) {}
