package com.aarovya.hospital.config;

import java.net.URI;
import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("aarovya.maps")
public record MapApiProperties(
        URI overpassUrl,
        URI nominatimUrl,
        URI osrmUrl,
        URI orsUrl,
        String orsApiKey,
        String userAgent,
        String nominatimContact,
        boolean nominatimEnabled,
        boolean drivingEnabled,
        int defaultRadiusMeters,
        Duration connectTimeout,
        Duration readTimeout) {

    public MapApiProperties {
        requireProviderUri(overpassUrl);
        requireProviderUri(nominatimUrl);
        requireProviderUri(osrmUrl);
        requireProviderUri(orsUrl);
        if (defaultRadiusMeters < 100 || defaultRadiusMeters > 20_000) {
            throw new IllegalArgumentException("Invalid default map radius");
        }
        if (userAgent == null || userAgent.isBlank() || !userAgent.startsWith("AAROVYA")
                || connectTimeout == null || connectTimeout.isZero() || connectTimeout.isNegative()
                || readTimeout == null || readTimeout.isZero() || readTimeout.isNegative()) {
            throw new IllegalArgumentException("Invalid map provider client settings");
        }
    }

    private static void requireProviderUri(URI uri) {
        if (uri == null || uri.getHost() == null || uri.getUserInfo() != null
                || uri.getRawQuery() != null || uri.getFragment() != null
                || !("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())
                        && ("localhost".equals(uri.getHost()) || "127.0.0.1".equals(uri.getHost())))) {
            throw new IllegalArgumentException("Map providers require HTTPS or a local test server");
        }
    }
}
