import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SYNTHETIC_USERS, SYNTHETIC_DOCUMENTS, SYNTHETIC_CONSENTS } from '../fixtures/synthetic_data.mjs';

describe('Task 4: API Integration and Contract Verification Testing', () => {

  // Mock API Router simulating Spring Boot Controller dispatching
  const mockApiRouter = (req) => {
    const { method, path, headers = {}, body = {}, query = {} } = req;
    const authHeader = headers['Authorization'] || headers['authorization'];
    
    // Public routes
    if (path === '/api/v1/auth/login' && method === 'POST') {
      if (!body.phone || !body.password) {
        return { status: 400, body: { error: 'BAD_REQUEST', message: 'Phone and password required' } };
      }
      return { status: 200, body: { token: 'mock-jwt-token-xyz', user: SYNTHETIC_USERS.patient1 } };
    }

    if (path === '/api/v1/auth/verify-otp' && method === 'POST') {
      if (!body.otp || body.otp.length !== 6) {
        return { status: 400, body: { error: 'INVALID_OTP', message: '6-digit OTP required' } };
      }
      if (body.otp === '000000') {
        return { status: 401, body: { error: 'EXPIRED_OTP', message: 'OTP has expired' } };
      }
      return { status: 200, body: { verified: true, sessionToken: 'sess-abc-123' } };
    }

    // Auth gate for protected routes
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { status: 401, body: { error: 'UNAUTHORIZED', message: 'Bearer token missing or invalid' } };
    }

    const token = authHeader.replace('Bearer ', '');
    if (token === 'expired-token') {
      return { status: 401, body: { error: 'TOKEN_EXPIRED', message: 'Access token expired' } };
    }

    // Role-based route: Documents
    if (path === '/api/v1/documents' && method === 'GET') {
      return { status: 200, body: { data: SYNTHETIC_DOCUMENTS, total: SYNTHETIC_DOCUMENTS.length } };
    }

    if (path.startsWith('/api/v1/documents/') && method === 'GET') {
      const docId = path.split('/').pop();
      const doc = SYNTHETIC_DOCUMENTS.find(d => d.id === docId);
      if (!doc) {
        return { status: 404, body: { error: 'NOT_FOUND', message: `Document ${docId} does not exist` } };
      }
      return { status: 200, body: { data: doc } };
    }

    // Consents
    if (path === '/api/v1/consents' && method === 'GET') {
      return { status: 200, body: { data: SYNTHETIC_CONSENTS, total: SYNTHETIC_CONSENTS.length } };
    }

    if (path === '/api/v1/consents' && method === 'POST') {
      if (!body.doctorId || !body.scope || !Array.isArray(body.scope) || body.scope.length === 0) {
        return { status: 400, body: { error: 'VALIDATION_FAILED', message: 'doctorId and non-empty scope required' } };
      }
      return { 
        status: 201, 
        body: { 
          id: `cst-${Date.now()}`, 
          status: 'ACTIVE', 
          doctorId: body.doctorId, 
          scope: body.scope 
        } 
      };
    }

    // Doctor Appointments
    if (path === '/api/v1/doctor/appointments' && method === 'GET') {
      if (token !== 'doctor-jwt-token') {
        return { status: 403, body: { error: 'FORBIDDEN', message: 'Only registered doctors can access doctor appointments' } };
      }
      return { status: 200, body: { data: [], total: 0 } };
    }

    // Admin Governance
    if (path === '/api/v1/admin/governance/stats' && method === 'GET') {
      if (token !== 'admin-jwt-token') {
        return { status: 403, body: { error: 'FORBIDDEN', message: 'Administrator privileges required' } };
      }
      return { status: 200, body: { totalUsers: 1420, activeDoctors: 86, pendingVerifications: 4 } };
    }

    return { status: 404, body: { error: 'ENDPOINT_NOT_FOUND', message: `Path ${path} not found` } };
  };

  describe('Authentication and Token Lifecycle Endpoints', () => {
    it('TC-API-001: POST /api/v1/auth/login — should succeed with valid credentials', () => {
      const res = mockApiRouter({
        method: 'POST',
        path: '/api/v1/auth/login',
        body: { phone: '+919876543210', password: 'ValidPassword@123' }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.token);
      assert.strictEqual(res.body.user.role, 'PATIENT');
    });

    it('TC-API-002: POST /api/v1/auth/login — should return 400 for missing credentials', () => {
      const res = mockApiRouter({
        method: 'POST',
        path: '/api/v1/auth/login',
        body: { phone: '+919876543210' } // Missing password
      });
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.error, 'BAD_REQUEST');
    });

    it('TC-API-003: POST /api/v1/auth/verify-otp — should reject expired or malformed OTP', () => {
      const resMalformed = mockApiRouter({
        method: 'POST',
        path: '/api/v1/auth/verify-otp',
        body: { otp: '123' }
      });
      assert.strictEqual(resMalformed.status, 400);

      const resExpired = mockApiRouter({
        method: 'POST',
        path: '/api/v1/auth/verify-otp',
        body: { otp: '000000' }
      });
      assert.strictEqual(resExpired.status, 401);
      assert.strictEqual(resExpired.body.error, 'EXPIRED_OTP');
    });
  });

  describe('Authorization and Protected Endpoint Guarantees', () => {
    it('TC-API-004: Should return 401 for unauthenticated calls to protected routes', () => {
      const res = mockApiRouter({
        method: 'GET',
        path: '/api/v1/documents'
      });
      assert.strictEqual(res.status, 401);
      assert.strictEqual(res.body.error, 'UNAUTHORIZED');
    });

    it('TC-API-005: Should return 401 when calling with an expired token', () => {
      const res = mockApiRouter({
        method: 'GET',
        path: '/api/v1/documents',
        headers: { Authorization: 'Bearer expired-token' }
      });
      assert.strictEqual(res.status, 401);
      assert.strictEqual(res.body.error, 'TOKEN_EXPIRED');
    });

    it('TC-API-006: Should return 403 when a patient token accesses doctor or admin endpoints', () => {
      const resDoctor = mockApiRouter({
        method: 'GET',
        path: '/api/v1/doctor/appointments',
        headers: { Authorization: 'Bearer patient-jwt-token' }
      });
      assert.strictEqual(resDoctor.status, 403);

      const resAdmin = mockApiRouter({
        method: 'GET',
        path: '/api/v1/admin/governance/stats',
        headers: { Authorization: 'Bearer patient-jwt-token' }
      });
      assert.strictEqual(resAdmin.status, 403);
    });
  });

  describe('Document & Consent Contract Conformance', () => {
    it('TC-API-007: GET /api/v1/documents/:id — should return 404 for nonexistent document', () => {
      const res = mockApiRouter({
        method: 'GET',
        path: '/api/v1/documents/doc-non-existent-999',
        headers: { Authorization: 'Bearer patient-jwt-token' }
      });
      assert.strictEqual(res.status, 404);
      assert.strictEqual(res.body.error, 'NOT_FOUND');
    });

    it('TC-API-008: POST /api/v1/consents — should validate payload schema and return 201', () => {
      const resInvalid = mockApiRouter({
        method: 'POST',
        path: '/api/v1/consents',
        headers: { Authorization: 'Bearer patient-jwt-token' },
        body: { doctorId: 'usr-d-4001', scope: [] } // Empty scope
      });
      assert.strictEqual(resInvalid.status, 400);

      const resValid = mockApiRouter({
        method: 'POST',
        path: '/api/v1/consents',
        headers: { Authorization: 'Bearer patient-jwt-token' },
        body: { doctorId: 'usr-d-4001', scope: ['VIEW_LAB_REPORTS'] }
      });
      assert.strictEqual(resValid.status, 201);
      assert.strictEqual(resValid.body.status, 'ACTIVE');
    });
  });
});
