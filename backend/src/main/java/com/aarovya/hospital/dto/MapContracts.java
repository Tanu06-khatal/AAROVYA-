package com.aarovya.hospital.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class MapContracts {
    private MapContracts() {}

    public enum FacilityType { ALL, HOSPITAL, LAB, PHARMACY }
    public enum TravelMode { DRIVING, WALKING }
    public enum DataSource { OPENSTREETMAP, NOMINATIM, OSRM, OPENROUTESERVICE }

    public record Point(
            @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
            @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude) {}

    public record FacilitySearch(
            @NotNull @Valid Point origin, @Min(100) @Max(20_000) Integer radiusMeters,
            FacilityType facilityType, @Min(1) @Max(20) Integer maxResults,
            @NotBlank @Size(max = 100) String query) {}

    public record LocationSearch(
            @NotBlank @Size(max = 100) String query,
            @Pattern(regexp = "(?i)in") String countryCode) {}

    public record Location(String name, double latitude, double longitude, DataSource source, boolean approximate) {}

    public record RouteRequest(@NotNull @Valid Point origin, @NotNull @Valid Point destination,
            @NotNull TravelMode travelMode) {}

    public record RouteResponse(TravelMode travelMode, DataSource source, long distanceMeters,
            long durationSeconds, List<Point> geometry) {}

    public record FacilityResults(DataSource source, String attribution, int totalResults, List<Facility> facilities) {}

    public record Facility(String facilityId, long osmId, String osmType, String name, FacilityType facilityType,
            String address, double latitude, double longitude, String phoneNumber, String websiteUrl,
            String openingHours, Boolean openNow, Boolean open24Hours, Boolean emergencyAvailable,
            String wheelchair, String operator, String speciality, Double rating, Integer reviewCount,
            Long straightLineDistanceMeters, Long roadDistanceMeters, Long durationSeconds, String navigationUrl,
            String osmUrl) {}
}
