package com.aarovya.hospital.dto;

public record NearbyHospitalResponse(
        String placeId,
        String hospitalName,
        String address,
        double latitude,
        double longitude,
        double distanceKm,
        String businessStatus,
        String googleMapsUrl,
        String directionsUrl
) {}
