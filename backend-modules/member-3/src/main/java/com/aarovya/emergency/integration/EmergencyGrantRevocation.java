package com.aarovya.emergency.integration;

import java.time.OffsetDateTime;

/** EmergencyAccessService invalidates all grants derived from a QR in the same transaction. */
public interface EmergencyGrantRevocation {

    void revokeAssociatedGrants(Long qrId, OffsetDateTime revokedAt);
}
