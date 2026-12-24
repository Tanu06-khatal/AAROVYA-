package com.aarovya.hospital.service;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URI;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.aarovya.hospital.config.MapApiProperties;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
class MapProviderClient {
    enum Provider {
        OVERPASS(5_000, 500), NOMINATIM(1_100, 500), OSRM(1_100, 500), ORS(2_000, 500);

        private final long intervalMs;
        private final int dailyLimit;

        Provider(long intervalMs, int dailyLimit) {
            this.intervalMs = intervalMs;
            this.dailyLimit = dailyLimit;
        }
    }

    private record Key(Provider provider, URI uri, Object body) {}
    private record Cached(JsonNode data, long expiresAt) {}
    private static final int MAX_CACHE_ENTRIES = 48;
    private static final int MAX_RESPONSE_BYTES = 2_000_000;
    private final RestClient http;
    private final ObjectMapper mapper;
    private final Map<Provider, Limit> limits = new EnumMap<>(Provider.class);
    private final LinkedHashMap<Key, Cached> cache = new LinkedHashMap<>(16, .75f, true);
    private final Map<Key, CompletableFuture<JsonNode>> requests = new ConcurrentHashMap<>();

    MapProviderClient(MapApiProperties settings, ObjectMapper mapper) {
        this.mapper = mapper;
        var factory = new SimpleClientHttpRequestFactory() {
            @Override
            protected void prepareConnection(HttpURLConnection connection, String method) throws IOException {
                super.prepareConnection(connection, method);
                connection.setInstanceFollowRedirects(false);
            }
        };
        factory.setConnectTimeout(settings.connectTimeout());
        factory.setReadTimeout(settings.readTimeout());
        this.http = RestClient.builder().requestFactory(factory)
                .defaultHeader(HttpHeaders.USER_AGENT, settings.userAgent())
                .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE).build();
        for (Provider provider : Provider.values()) {
            limits.put(provider, new Limit(provider));
        }
    }

    JsonNode get(Provider provider, URI uri, Duration ttl) {
        return request(provider, uri, null, null, null, ttl);
    }

    JsonNode post(Provider provider, URI uri, String body, MediaType mediaType, String apiKey, Duration ttl) {
        return request(provider, uri, body, mediaType, apiKey, ttl);
    }

    private JsonNode request(Provider provider, URI uri, String body, MediaType type, String apiKey, Duration ttl) {
        var key = new Key(provider, uri, body);
        var cached = getCached(key);
        if (cached != null) return cached;

        var result = new CompletableFuture<JsonNode>();
        var prior = requests.putIfAbsent(key, result);
        if (prior != null) {
            try {
                return prior.join();
            } catch (CompletionException error) {
                if (error.getCause() instanceof RuntimeException cause) throw cause;
                throw error;
            }
        }
        try {
            var data = getCached(key);
            if (data == null) {
                data = fetch(provider, uri, body, type, apiKey);
                if (!ttl.isZero()) {
                    synchronized (cache) {
                        if (cache.size() >= MAX_CACHE_ENTRIES) cache.pollFirstEntry();
                        cache.put(key, new Cached(data, System.nanoTime() + ttl.toNanos()));
                    }
                }
            }
            result.complete(data);
            return data;
        } catch (RuntimeException error) {
            result.completeExceptionally(error);
            throw error;
        } finally {
            requests.remove(key, result);
        }
    }

    private JsonNode getCached(Key key) {
        synchronized (cache) {
            var entry = cache.get(key);
            if (entry == null) return null;
            if (System.nanoTime() < entry.expiresAt()) return entry.data();
            cache.remove(key);
            return null;
        }
    }

    private JsonNode fetch(Provider provider, URI uri, String body, MediaType type, String apiKey) {
        var limit = limits.get(provider);
        limit.acquire();
        try {
            var request = http.method(body == null ? HttpMethod.GET : HttpMethod.POST).uri(uri);
            if (apiKey != null) request.header(HttpHeaders.AUTHORIZATION, apiKey);
            if (body != null) request.contentType(type).body(body);
            return request.exchange((outbound, response) -> {
                int status = response.getStatusCode().value();
                if (status == 429 || status == 503) {
                    limit.cooldown(response.getHeaders().getFirst(HttpHeaders.RETRY_AFTER));
                    throw new ResponseStatusException(status == 429 ? HttpStatus.TOO_MANY_REQUESTS
                            : HttpStatus.SERVICE_UNAVAILABLE, "Map provider is busy. Try again later.");
                }
                if (status == 404 && (provider == Provider.NOMINATIM || provider == Provider.ORS)) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No location or route found.");
                }
                if (status < 200 || status >= 300) {
                    throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Map provider is unavailable.");
                }
                var bytes = response.getBody().readNBytes(MAX_RESPONSE_BYTES + 1);
                if (bytes.length > MAX_RESPONSE_BYTES) {
                    throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Map response too large. Use a smaller search.");
                }
                try {
                    var payload = mapper.readTree(bytes);
                    if (payload != null && (payload.isObject() || payload.isArray())) return payload;
                } catch (IOException ignored) {
                    // The response is controlled by an external provider.
                }
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Map provider returned an invalid response.");
            });
        } catch (RestClientException error) {
            limit.cooldown(null);
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Map provider could not be reached.");
        } finally {
            limit.release();
        }
    }

    private static final class Limit {
        private final Provider provider;
        private long nextAllowedAt;
        private LocalDate utcDay;
        private int count;
        private boolean busy;

        private Limit(Provider provider) {
            this.provider = provider;
            this.nextAllowedAt = System.nanoTime();
        }

        private synchronized void acquire() {
            var today = LocalDate.now(ZoneOffset.UTC);
            if (!today.equals(utcDay)) {
                utcDay = today;
                count = 0;
            }
            long now = System.nanoTime();
            if (busy || now < nextAllowedAt || count >= provider.dailyLimit) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Please wait before requesting map data again.");
            }
            busy = true;
            count++;
            nextAllowedAt = now + Duration.ofMillis(provider.intervalMs).toNanos();
        }

        private synchronized void cooldown(String retryAfter) {
            long seconds = 30;
            if (retryAfter != null) {
                try {
                    seconds = Long.parseLong(retryAfter);
                } catch (NumberFormatException ignored) {
                    try {
                        seconds = Duration.between(java.time.Instant.now(), java.time.ZonedDateTime.parse(
                                retryAfter, java.time.format.DateTimeFormatter.RFC_1123_DATE_TIME).toInstant()).toSeconds() + 1;
                    } catch (java.time.format.DateTimeParseException invalidHeader) {
                        // Keep the conservative default.
                    }
                }
            }
            nextAllowedAt = Math.max(nextAllowedAt,
                    System.nanoTime() + Duration.ofSeconds(Math.clamp(seconds, 5, 86_400)).toNanos());
        }

        private synchronized void release() {
            busy = false;
        }
    }
}
