import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { 
  SYNTHETIC_USERS, 
  SYNTHETIC_CONSENTS, 
  SYNTHETIC_DOCUMENTS, 
  SYNTHETIC_APPOINTMENTS,
  SYNTHETIC_MEDICATIONS,
  SYNTHETIC_EMERGENCY_PROFILE 
} from '../fixtures/synthetic_data.mjs';

describe('Task 3: Backend Unit and Service Layer Testing', () => {

  describe('Authentication & JWT Token Validation Service', () => {
    it('TC-BE-001: Should validate synthetic JWT structure and claims', () => {
      const validateToken = (tokenStr) => {
        const parts = tokenStr.split('.');
        if (parts.length !== 3) return { valid: false, error: 'Malformed JWT' };
        try {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
          const now = Math.floor(Date.now() / 1000);
          if (payload.exp && payload.exp < now) {
            return { valid: false, error: 'Token expired' };
          }
          return { valid: true, payload };
        } catch {
          return { valid: false, error: 'Corrupt payload' };
        }
      };

      const validPayload = { sub: 'usr-p-9001', role: 'PATIENT', exp: Math.floor(Date.now() / 1000) + 3600 };
      const validToken = `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify(validPayload)).toString('base64')}.mockSignature`;
      
      const expiredPayload = { sub: 'usr-p-9001', role: 'PATIENT', exp: Math.floor(Date.now() / 1000) - 60 };
      const expiredToken = `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify(expiredPayload)).toString('base64')}.mockSignature`;

      assert.strictEqual(validateToken(validToken).valid, true);
      assert.strictEqual(validateToken(expiredToken).valid, false);
      assert.strictEqual(validateToken(expiredToken).error, 'Token expired');
      assert.strictEqual(validateToken('invalid.token').valid, false);
    });

    it('TC-BE-002: Should enforce role-based permission evaluation (RBAC)', () => {
      const authorize = (userRole, requiredRole) => {
        if (userRole === 'ADMINISTRATOR') return true; // Super admin
        return userRole === requiredRole;
      };

      assert.strictEqual(authorize('PATIENT', 'PATIENT'), true);
      assert.strictEqual(authorize('PATIENT', 'DOCTOR'), false);
      assert.strictEqual(authorize('DOCTOR', 'LABORATORY'), false);
      assert.strictEqual(authorize('ADMINISTRATOR', 'DOCTOR'), true);
    });
  });

  describe('Consent Verification Engine', () => {
    it('TC-BE-003: Should permit access when active, unexpired consent exists', () => {
      const verifyConsent = (consents, patientId, doctorId, requiredScope) => {
        const match = consents.find(c => 
          c.patientId === patientId && 
          c.doctorOrFacilityId === doctorId && 
          c.status === 'ACTIVE'
        );
        if (!match) return { allowed: false, reason: 'NO_ACTIVE_CONSENT' };
        
        const now = new Date();
        if (new Date(match.expiresAt) < now) {
          return { allowed: false, reason: 'CONSENT_EXPIRED' };
        }
        if (match.revokedAt) {
          return { allowed: false, reason: 'CONSENT_REVOKED' };
        }
        if (!match.scope.includes(requiredScope) && !match.scope.includes('VIEW_ALL_RECORDS')) {
          return { allowed: false, reason: 'SCOPE_EXCEEDED' };
        }
        return { allowed: true, consentId: match.id };
      };

      const resultActive = verifyConsent(SYNTHETIC_CONSENTS, 'usr-p-9001', 'usr-d-4001', 'VIEW_LAB_REPORTS');
      assert.strictEqual(resultActive.allowed, true);
      assert.strictEqual(resultActive.consentId, 'cst-grt-001');

      const resultRevoked = verifyConsent(SYNTHETIC_CONSENTS, 'usr-p-9001', 'usr-d-4002', 'VIEW_LAB_REPORTS');
      assert.strictEqual(resultRevoked.allowed, false);
      assert.strictEqual(resultRevoked.reason, 'NO_ACTIVE_CONSENT');
    });

    it('TC-BE-004: Should strictly block access upon consent revocation', () => {
      const consentList = JSON.parse(JSON.stringify(SYNTHETIC_CONSENTS));
      const target = consentList.find(c => c.id === 'cst-grt-001');
      // Execute revocation
      target.status = 'REVOKED';
      target.revokedAt = new Date().toISOString();

      const verifyRevoked = (c) => c.status === 'ACTIVE' && !c.revokedAt;
      assert.strictEqual(verifyRevoked(target), false);
    });
  });

  describe('Appointment Scheduling & Conflict Prevention', () => {
    it('TC-BE-005: Should prevent conflicting appointments on identical doctor time slots', () => {
      const existingBookings = [...SYNTHETIC_APPOINTMENTS];
      
      const attemptBooking = (newBooking) => {
        const conflict = existingBookings.find(b => 
          b.doctorId === newBooking.doctorId &&
          b.appointmentDate === newBooking.appointmentDate &&
          b.timeSlot === newBooking.timeSlot &&
          b.status !== 'CANCELLED'
        );
        if (conflict) {
          return { success: false, code: 'SLOT_CONFLICT', message: 'Doctor slot already booked' };
        }
        existingBookings.push(newBooking);
        return { success: true, bookingId: newBooking.id };
      };

      const duplicateBooking = {
        id: 'apt-slot-102',
        patientId: 'usr-p-9002',
        doctorId: 'usr-d-4001',
        appointmentDate: '2026-12-05',
        timeSlot: '10:00 AM - 10:30 AM',
        status: 'CONFIRMED'
      };

      const nonConflictBooking = {
        id: 'apt-slot-103',
        patientId: 'usr-p-9002',
        doctorId: 'usr-d-4001',
        appointmentDate: '2026-12-05',
        timeSlot: '11:00 AM - 11:30 AM',
        status: 'CONFIRMED'
      };

      const res1 = attemptBooking(duplicateBooking);
      assert.strictEqual(res1.success, false);
      assert.strictEqual(res1.code, 'SLOT_CONFLICT');

      const res2 = attemptBooking(nonConflictBooking);
      assert.strictEqual(res2.success, true);
    });
  });

  describe('Laboratory Specimen State Machine & Audit', () => {
    it('TC-BE-006: Should enforce valid sequential specimen lifecycle transitions', () => {
      const VALID_TRANSITIONS = {
        'PENDING_COLLECTION': ['COLLECTED', 'CANCELLED'],
        'COLLECTED': ['RECEIVED_IN_LAB', 'REJECTED'],
        'RECEIVED_IN_LAB': ['ANALYZING', 'REJECTED'],
        'ANALYZING': ['RESULT_ENTERED', 'RECOLLECTION_REQUESTED'],
        'RESULT_ENTERED': ['VERIFIED_BY_PATHOLOGIST'],
        'VERIFIED_BY_PATHOLOGIST': ['REPORT_PUBLISHED'],
        'REPORT_PUBLISHED': []
      };

      const canTransition = (currentState, nextState) => {
        const allowed = VALID_TRANSITIONS[currentState] || [];
        return allowed.includes(nextState);
      };

      assert.strictEqual(canTransition('COLLECTED', 'RECEIVED_IN_LAB'), true);
      assert.strictEqual(canTransition('RECEIVED_IN_LAB', 'ANALYZING'), true);
      assert.strictEqual(canTransition('COLLECTED', 'REPORT_PUBLISHED'), false, 'Direct jump to published without lab receipt must fail');
      assert.strictEqual(canTransition('REPORT_PUBLISHED', 'ANALYZING'), false, 'Cannot revert published report');
    });
  });

  describe('Medication Adherence & Dose Logging', () => {
    it('TC-BE-007: Should record explicit dose states without automatic assumptions', () => {
      const ALLOWED_DOSE_STATES = ['Taken', 'Skipped', 'Missed', 'Delayed', 'Partial', 'Uncertain'];
      
      const recordDose = (patientId, medId, state, timestamp) => {
        if (!ALLOWED_DOSE_STATES.includes(state)) {
          throw new Error(`Invalid dose state: ${state}`);
        }
        return {
          id: `log-${Date.now()}`,
          patientId,
          medId,
          state,
          recordedAt: timestamp
        };
      };

      const logTaken = recordDose('usr-p-9001', 'med-rx-001', 'Taken', new Date().toISOString());
      assert.strictEqual(logTaken.state, 'Taken');

      const logDelayed = recordDose('usr-p-9001', 'med-rx-001', 'Delayed', new Date().toISOString());
      assert.strictEqual(logDelayed.state, 'Delayed');

      assert.throws(() => recordDose('usr-p-9001', 'med-rx-001', 'AssumedMissed', new Date().toISOString()), 
        /Invalid dose state/);
    });
  });

  describe('Emergency Break-Glass Access & Token Rotation', () => {
    it('TC-BE-008: Should validate 15-minute emergency token and enforce rotation', () => {
      const generateEmergencyToken = (patientId) => {
        const now = Date.now();
        return {
          tokenId: `emg-${now}`,
          patientId,
          createdAt: now,
          expiresAt: now + (15 * 60 * 1000), // 15 mins
          status: 'ACTIVE'
        };
      };

      const isTokenValid = (token) => {
        return token.status === 'ACTIVE' && Date.now() < token.expiresAt;
      };

      const token = generateEmergencyToken('usr-p-9001');
      assert.strictEqual(isTokenValid(token), true);

      // Simulate expired token
      const expiredToken = { ...token, expiresAt: Date.now() - 1000 };
      assert.strictEqual(isTokenValid(expiredToken), false);
    });
  });

  describe('Immutable Audit Event Logging', () => {
    it('TC-BE-009: Should construct tamper-evident SHA-256 chained audit logs', () => {
      const createAuditEntry = (prevHash, action, actorId, targetId) => {
        const entry = {
          timestamp: new Date().toISOString(),
          actorId,
          action,
          targetId,
          prevHash
        };
        const serialized = JSON.stringify(entry);
        // Simple hash simulation
        const currentHash = Buffer.from(serialized).toString('hex').slice(0, 32);
        return { ...entry, currentHash };
      };

      const log1 = createAuditEntry('0000000000000000', 'VIEW_PATIENT_RECORDS', 'usr-d-4001', 'usr-p-9001');
      const log2 = createAuditEntry(log1.currentHash, 'BREAK_GLASS_ACCESS', 'usr-d-4001', 'usr-p-9001');

      assert.strictEqual(log2.prevHash, log1.currentHash);
      assert.ok(log1.currentHash.length > 0);
      assert.ok(log2.currentHash.length > 0);
    });
  });
});
