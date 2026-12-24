# Nearby healthcare technical audit

## Existing implementation

- The active React 18 project in Desktop Downloads renders `NearbyHospitals.tsx` and `HospitalDetails.tsx` under the patient portal. The sidebar and router already expose both screens. The first screen uses browser geolocation and a custom map assembled from Google tile URLs. Its starting city, markers, facility names, ratings and opening states come from local fixtures. It derives travel times from fixed multipliers, including an EMS mode. The details screen can fall back to the first fixture when its ID is unknown.
- Spring Boot has a separate authenticated `POST /api/v1/hospitals/nearby` under `com.aarovya.hospital`. `NearbyHospitalService` calls Google Places with a server-side key. The React feature does not consume this endpoint. The controller has a local error handler because the application advice is scoped to other packages. No hospital-specific automated tests were found.
- The current module needs no database changes. The Spring Security filter chain already requires a valid session for these routes. External facilities have no relationship to the verified doctor and laboratory registry.
- The direct tile endpoint and demo information are the main risks. A patient can see a plausible ETA, rating, or emergency label without provider evidence. The service will avoid logging request payloads and keep route origins out of its cache. Public providers receive only the parameters needed for the selected operation.

## Implementation sequence

1. Replace Google Places configuration and transport in the existing hospital package. Keep the old hospital-only response for existing three-field requests, and add typed discovery, detail, location, and route contracts.
2. Add bounded provider caches, coalescing for identical requests, provider timeouts and cooldowns, safe response mapping, and fixture tests. Reuse the JWT gate and keep HTTP errors consistent with the app.
3. Replace the map rendering and adapt the existing patient screens and styling to provider data. Add an explicit search flow, route controls, map attribution, and incomplete-data states.
4. Verify backend and frontend builds, API contracts, and controlled public-coordinate requests. Ship Postman and setup documentation.

## Files and dependencies

- Change the nearby controller, service, request DTO, and the maps section in `application.properties`. Add typed configuration and focused provider clients, DTOs and tests under `com.aarovya.hospital`.
- Change `frontend/src/pages/patient/NearbyHospitals.tsx` and `HospitalDetails.tsx`, and add a patient facility API module. Use Leaflet 1.9 and React Leaflet 4 with the existing React 18 version.
- Remove the Google tile and Google Places calls from this feature. Keep the external Google directions link as an ordinary navigation link. Keep shared demo assets used by other screens. No schema files or other feature packages need removal.

## Provider policy

- For public Nominatim, opt in deliberately, give the application a meaningful contact identifier, throttle to at most one outbound request per second across the application, cache repeated searches and submit only on explicit user actions. Keep it on a single local instance unless the operator provides coordinated limits or a dedicated provider. Geocode public place names, avoid home addresses and confidential material, and round coordinates before optional reverse requests. [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/)
- Use small manual Overpass searches on shared infrastructure. Shared servers load-shed traffic and are unsuitable as a guaranteed production dependency. [Overpass public instance guidance](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html)
- OSRM's public demo is for reasonable non-commercial use at at most one request per second. Travel time is an estimate from the provider. [OSRM demo policy](https://github.com/Project-OSRM/osrm-backend/wiki/Demo-server)
- Optional walking uses the current HeiGIT hostname with a server-side key. Confirm current account quota before turning it on. [HeiGIT endpoint migration](https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912) · [HeiGIT plans](https://account.heigit.org/info/plans)
- Show OpenStreetMap attribution and let browsers respect HTTP caching. Interactive tiles are limited to the visible map. [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/)
