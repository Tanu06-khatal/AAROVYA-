package com.aarovya.hospital.service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.aarovya.hospital.dto.NearbyHospitalRequest;
import com.aarovya.hospital.dto.NearbyHospitalResponse;
import com.fasterxml.jackson.databind.JsonNode;

@Service
public class NearbyHospitalService {

    private static final String GOOGLE_URL =
            "https://places.googleapis.com/v1/places:searchNearby";

    private static final String FIELD_MASK =
            "places.id,"
            + "places.displayName,"
            + "places.formattedAddress,"
            + "places.location,"
            + "places.googleMapsUri,"
            + "places.businessStatus,"
            + "places.primaryType";

    private final RestClient restClient;
    private final String apiKey;
    private final URI endpoint;

    private final int defaultRadius;
    private final int maxRadius;
    private final int maxResults;
    private final int requestsPerMinute;

    // Local-process request rate limiting.
    private long windowStart = System.nanoTime();
    private int windowCount = 0;

    public NearbyHospitalService(

            @Value("${aarovya.maps.places-api-key:}")
            String apiKey,

            @Value("${aarovya.maps.nearby-search-url:https://places.googleapis.com/v1/places:searchNearby}")
            String url,

            @Value("${aarovya.maps.default-radius-meters:5000}")
            int defaultRadius,

            @Value("${aarovya.maps.max-radius-meters:20000}")
            int maxRadius,

            @Value("${aarovya.maps.max-results:20}")
            int maxResults,

            @Value("${aarovya.maps.requests-per-minute:20}")
            int requestsPerMinute

    ) {

        if (!GOOGLE_URL.equals(url)) {

            throw new IllegalArgumentException(
                    "Unexpected Google Places endpoint."
            );
        }

        if (maxRadius < 100
                || maxRadius > 50000
                || defaultRadius < 100
                || defaultRadius > maxRadius
                || maxResults < 1
                || maxResults > 20
                || requestsPerMinute < 1) {

            throw new IllegalArgumentException(
                    "Invalid hospital search configuration."
            );
        }

        this.apiKey = apiKey == null ? "" : apiKey.strip();
        this.endpoint = URI.create(url);

        this.defaultRadius = defaultRadius;
        this.maxRadius = maxRadius;
        this.maxResults = maxResults;
        this.requestsPerMinute = requestsPerMinute;

        HttpClient client = HttpClient.newBuilder()

                .connectTimeout(Duration.ofSeconds(5))

                .followRedirects(HttpClient.Redirect.NEVER)

                .build();

        JdkClientHttpRequestFactory factory =
                new JdkClientHttpRequestFactory(client);

        factory.setReadTimeout(Duration.ofSeconds(10));

        this.restClient = RestClient.builder()

                .requestFactory(factory)

                .build();
    }

    public List<NearbyHospitalResponse> findNearbyHospitals(
            NearbyHospitalRequest request) {

        validate(request);

        if (apiKey.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Hospital search is not configured."
            );
        }

        int radius = request.radiusMeters() == null

                ? defaultRadius

                : request.radiusMeters();

        // Search for establishments primarily classified as hospitals.
        Map<String, Object> body = Map.of(

                "includedPrimaryTypes", List.of("hospital"),

                "maxResultCount", maxResults,

                "rankPreference", "DISTANCE",

                "locationRestriction", Map.of(

                        "circle", Map.of(

                                "center", Map.of(

                                        "latitude",
                                        request.latitude(),

                                        "longitude",
                                        request.longitude()
                                ),

                                "radius", radius
                        )
                )
        );

        consumeRequest();

        JsonNode response;

        try {

            response = restClient.post()

                    .uri(endpoint)

                    .contentType(MediaType.APPLICATION_JSON)

                    .header("X-Goog-Api-Key", apiKey)

                    .header("X-Goog-FieldMask", FIELD_MASK)

                    .body(body)

                    .retrieve()

                    .body(JsonNode.class);

        } catch (RestClientException ex) {

            // Never expose provider credentials or raw error bodies.
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Hospital search service is unavailable."
            );
        }

        if (response == null
                || !response.isObject()
                || response.has("error")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Invalid response from hospital search service."
            );
        }

        JsonNode places = response.path("places");

        if (places.isMissingNode()) {

            return List.of();
        }

        if (!places.isArray()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Invalid hospital result format."
            );
        }

        List<NearbyHospitalResponse> results =
                new ArrayList<>();

        for (JsonNode place : places) {

            // Accept only places whose primary category is hospital.
            String primaryType = place.path("primaryType")
                    .asText("");

            if (!"hospital".equals(primaryType)) {

                continue;
            }

            // Exclude closed hospitals and future openings.
            String status = place.path("businessStatus")
                    .asText("UNKNOWN");

            if ("CLOSED_PERMANENTLY".equals(status)
                    || "CLOSED_TEMPORARILY".equals(status)
                    || "FUTURE_OPENING".equals(status)) {

                continue;
            }

            JsonNode location = place.path("location");

            if (!location.path("latitude").isNumber()
                    || !location.path("longitude").isNumber()) {

                continue;
            }

            double lat = location.path("latitude")
                    .asDouble();

            double lon = location.path("longitude")
                    .asDouble();

            if (!validLatitude(lat)
                    || !validLongitude(lon)) {

                continue;
            }

            String id = place.path("id")
                    .asText("");

            String name = place.path("displayName")
                    .path("text")
                    .asText("");

            if (id.isBlank() || name.isBlank()) {

                continue;
            }

            // Calculate straight-line distance in kilometers.
            double distance = distanceKm(

                    request.latitude(),

                    request.longitude(),

                    lat,

                    lon
            );

            // Generate Google Maps navigation URL.
            String directions =
                    "https://www.google.com/maps/dir/?api=1"

                    + "&destination="
                    + lat
                    + "%2C"
                    + lon

                    + "&destination_place_id="

                    + URLEncoder.encode(
                            id,
                            StandardCharsets.UTF_8
                    );

            NearbyHospitalResponse hospital =
                    new NearbyHospitalResponse(

                            id,

                            name,

                            place.path("formattedAddress")
                                    .asText("Address unavailable"),

                            lat,

                            lon,

                            Math.round(distance * 1000.0)
                                    / 1000.0,

                            status,

                            place.path("googleMapsUri")
                                    .asText(""),

                            directions
                    );

            results.add(hospital);
        }

        // Sort hospitals from nearest to farthest.
        results.sort(

                Comparator.comparingDouble(
                        NearbyHospitalResponse::distanceKm
                )
        );

        return results;
    }

    // Protect against excessive hospital search requests.
    private synchronized void consumeRequest() {

        long now = System.nanoTime();

        if (now - windowStart
                >= Duration.ofMinutes(1).toNanos()) {

            windowStart = now;
            windowCount = 0;
        }

        if (windowCount >= requestsPerMinute) {

            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Hospital search limit reached. Please try again shortly."
            );
        }

        windowCount++;
    }

    // Validate coordinates and search radius.
    private void validate(NearbyHospitalRequest request) {

        if (request == null
                || request.latitude() == null
                || request.longitude() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Latitude and longitude are required."
            );
        }

        if (!validLatitude(request.latitude())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid latitude."
            );
        }

        if (!validLongitude(request.longitude())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid longitude."
            );
        }

        int radius = request.radiusMeters() == null

                ? defaultRadius

                : request.radiusMeters();

        if (radius < 100 || radius > maxRadius) {

            throw new ResponseStatusException(

                    HttpStatus.BAD_REQUEST,

                    "Radius must be between 100 and "
                            + maxRadius + " meters."
            );
        }
    }

    private static boolean validLatitude(double value) {

        return Double.isFinite(value)

                && value >= -90

                && value <= 90;
    }

    private static boolean validLongitude(double value) {

        return Double.isFinite(value)

                && value >= -180

                && value <= 180;
    }

    // Haversine formula: straight-line distance, not road distance.
    private static double distanceKm(

            double lat1,
            double lon1,
            double lat2,
            double lon2

    ) {

        final double earthRadiusKm = 6371.0088;

        double deltaLat =
                Math.toRadians(lat2 - lat1);

        double deltaLon =
                Math.toRadians(lon2 - lon1);

        double a =

                Math.pow(Math.sin(deltaLat / 2), 2)

                + Math.cos(Math.toRadians(lat1))

                * Math.cos(Math.toRadians(lat2))

                * Math.pow(Math.sin(deltaLon / 2), 2);

        a = Math.max(0.0, Math.min(1.0, a));

        double c = 2 * Math.atan2(

                Math.sqrt(a),

                Math.sqrt(1 - a)
        );

        return earthRadiusKm * c;
    }
}