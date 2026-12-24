package com.aarovya.hospital.dto;

import com.aarovya.hospital.dto.MapContracts.FacilityType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record NearbyHospitalRequest(
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude,
        @Min(100) @Max(20_000) Integer radiusMeters,
        FacilityType facilityType,
        @Min(1) @Max(20) Integer maxResults
) {}
