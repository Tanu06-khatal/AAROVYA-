package com.aarovya.emergency.service;

import java.time.DateTimeException;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.emergency.dto.request.QrCreateRequest;
import com.aarovya.emergency.dto.response.QrResponse;
import com.aarovya.emergency.entity.EmergencyProfile;
import com.aarovya.emergency.entity.EmergencyQrToken;
import com.aarovya.emergency.enums.EmergencyQrStatus;
import com.aarovya.emergency.integration.EmergencyGrantRevocation;
import com.aarovya.emergency.qr.EmergencyQrCodec;
import com.aarovya.emergency.repository.EmergencyProfileRepository;
import com.aarovya.emergency.repository.EmergencyQrTokenRepository;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;

@Service
@Transactional
public class EmergencyQrService {

    private final EmergencyProfileRepository profiles;
    private final EmergencyQrTokenRepository tokens;
    private final EmergencyAuthorization authorization;
    private final EmergencyQrCodec codec;
    private final Optional<EmergencyGrantRevocation> grantRevocation;
    private final String maximumLifetime;

    public EmergencyQrService(EmergencyProfileRepository profiles, EmergencyQrTokenRepository tokens,
            EmergencyAuthorization authorization, EmergencyQrCodec codec, Optional<EmergencyGrantRevocation> grantRevocation,
            @Value("${aarovya.emergency.qr.max-lifetime}") String maximumLifetime) {
        this.profiles = profiles;
        this.tokens = tokens;
        this.authorization = authorization;
        this.codec = codec;
        this.grantRevocation = grantRevocation;
        this.maximumLifetime = maximumLifetime;
    }

    public QrResponse createQr(Long patientId, QrCreateRequest request, String requestId) {
        validateId(patientId);
        Long actor = authorization.currentActor();
        authorization.requirePatientAccess(actor, patientId, "EMERGENCY_QR", null,
                RecordPermission.EMERGENCY_QR_CREATE, requestId);

        // Serialize rotations and revocations for the same emergency profile.
        EmergencyProfile profile = profiles.findByPatientIdForUpdate(patientId).orElseThrow(() -> {
            authorization.audit(actor, patientId, "EMERGENCY_QR", null, "EMERGENCY_QR_CREATE", "DENIED",
                    "Missing resource", requestId);
            return new RecordException(HttpStatus.NOT_FOUND, "EMERGENCY_PROFILE_NOT_FOUND", "Emergency profile not found.");
        });
        OffsetDateTime now = OffsetDateTime.now();
        OffsetDateTime expiresAt = request == null || request.getExpiresAt() == null ? null
                : request.getExpiresAt().truncatedTo(ChronoUnit.MICROS);
        // PostgreSQL stores timestamps at microsecond precision; return the same effective expiry.
        validateExpiry(expiresAt, now);

        Optional<EmergencyQrToken> current = tokens.findByEmergencyProfileIdAndStatus(profile.getEmergencyProfileId(),
                EmergencyQrStatus.ACTIVE);
        if (current.isPresent()) {
            EmergencyQrToken old = current.get();
            EmergencyGrantRevocation revoker = requireGrantRevocation();
            if (old.getExpiresAt().isAfter(now)) {
                old.setStatus(EmergencyQrStatus.REVOKED);
                old.setRevokedAt(now);
            } else {
                old.setStatus(EmergencyQrStatus.EXPIRED);
            }
            // Flush the old status before inserting the new active row under the partial unique index.
            tokens.saveAndFlush(old);
            revoker.revokeAssociatedGrants(old.getQrId(), now);
            authorization.audit(actor, patientId, "EMERGENCY_QR", old.getQrId(), "EMERGENCY_QR_ROTATE", "ALLOWED",
                    null, requestId);
        }

        String rawToken = codec.generateToken();
        String image = codec.createQrImageBase64(rawToken);
        EmergencyQrToken token = new EmergencyQrToken(profile.getEmergencyProfileId(), codec.hashToken(rawToken),
                now.truncatedTo(ChronoUnit.MICROS),
                expiresAt, EmergencyQrStatus.ACTIVE);
        token = tokens.saveAndFlush(token);
        authorization.audit(actor, patientId, "EMERGENCY_QR", token.getQrId(), "EMERGENCY_QR_CREATE", "ALLOWED",
                null, requestId);
        return new QrResponse(token.getQrId(), image, token.getExpiresAt());
    }

    public void revokeQr(Long qrId, String requestId) {
        validateId(qrId);
        Long actor = authorization.currentActor();
        Long profileId = tokens.findProfileIdByQrId(qrId).orElseThrow(() -> {
            authorization.audit(actor, null, "EMERGENCY_QR", qrId, "EMERGENCY_QR_REVOKE", "DENIED", "Missing resource", requestId);
            return notFound();
        });
        // Lock the parent before reading the current token state, in the same order as rotation.
        EmergencyProfile profile = profiles.findByIdForUpdate(profileId).orElseThrow(this::notFound);
        authorization.requirePatientAccess(actor, profile.getPatientId(), "EMERGENCY_QR", qrId,
                RecordPermission.EMERGENCY_QR_REVOKE, requestId);

        EmergencyQrToken token = tokens.findById(qrId).orElseThrow(this::notFound);
        if (token.getStatus() != EmergencyQrStatus.REVOKED) {
            EmergencyGrantRevocation revoker = requireGrantRevocation();
            OffsetDateTime now = OffsetDateTime.now();
            token.setStatus(EmergencyQrStatus.REVOKED);
            token.setRevokedAt(now);
            tokens.saveAndFlush(token);
            revoker.revokeAssociatedGrants(qrId, now);
        }
        authorization.audit(actor, profile.getPatientId(), "EMERGENCY_QR", qrId, "EMERGENCY_QR_REVOKE", "ALLOWED",
                null, requestId);
    }

    /** Internal Phase 5 lookup only; caller must first authenticate and verify the professional. */
    public Optional<Long> findActiveQrId(String rawToken) {
        if (!codec.isTokenFormat(rawToken)) {
            return Optional.empty();
        }
        return tokens.findByTokenHash(codec.hashToken(rawToken))
                .filter(token -> token.isActiveAt(OffsetDateTime.now()))
                .map(EmergencyQrToken::getQrId);
    }

    private void validateExpiry(OffsetDateTime expiry, OffsetDateTime now) {
        if (expiry == null || !expiry.isAfter(now)) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_QR_EXPIRY", "QR expiry must be in the future.");
        }

        OffsetDateTime maximumExpiry;
        try {
            Duration duration = Duration.parse(maximumLifetime);
            if (duration.isNegative() || duration.isZero()) {
                throw new IllegalArgumentException();
            }
            maximumExpiry = now.plus(duration);
        } catch (DateTimeException | IllegalArgumentException | ArithmeticException ex) {
            throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "QR_POLICY_UNAVAILABLE",
                    "An approved maximum QR lifetime must be configured.");
        }
        if (expiry.isAfter(maximumExpiry)) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_QR_EXPIRY", "QR expiry exceeds the configured maximum lifetime.");
        }
    }

    private EmergencyGrantRevocation requireGrantRevocation() {
        return grantRevocation.orElseThrow(() -> new RecordException(HttpStatus.SERVICE_UNAVAILABLE,
                "DEPENDENCY_UNAVAILABLE", "Emergency grant revocation is unavailable."));
    }

    private void validateId(Long id) {
        if (id == null || id <= 0) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "A positive ID is required.");
        }
    }

    private RecordException notFound() {
        return new RecordException(HttpStatus.NOT_FOUND, "EMERGENCY_QR_NOT_FOUND", "Emergency QR not found.");
    }
}
