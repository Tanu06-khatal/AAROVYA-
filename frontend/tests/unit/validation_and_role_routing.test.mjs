import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcDir = path.resolve(__dirname, '../../src');

async function loadTsModule(relPath, replacements = {}) {
  let source = fs.readFileSync(path.join(srcDir, relPath), 'utf8');
  for (const [target, replacement] of Object.entries(replacements)) {
    source = source.replace(target, replacement);
  }
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
    },
  });
  const encoded = Buffer.from(transpiled.outputText, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}`);
}

describe('AAROVYA Actual Source Validation & Role Routing Tests', async () => {
  const validation = await loadTsModule('utils/validation.ts');
  const apiClient = await loadTsModule('services/apiClient.ts', {
    "import { UserRole } from '../types';": '',
    "export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\\/+$/, '');":
      "export const API_BASE_URL = '';",
  });

  describe('Email Validation (src/utils/validation.ts)', () => {
    it('rejects empty email', () => {
      const res = validation.validateEmail('   ');
      assert.strictEqual(res.valid, false);
      assert.strictEqual(res.error, 'Email address is required.');
    });

    it('rejects invalid email format', () => {
      assert.strictEqual(validation.validateEmail('not-an-email').valid, false);
      assert.strictEqual(validation.validateEmail('user@domain').valid, false);
      assert.strictEqual(validation.validateEmail('bad..dots@gmail.com').valid, false);
      assert.strictEqual(validation.validateEmail('.leading@gmail.com').valid, false);
      assert.strictEqual(validation.validateEmail('has space@gmail.com').valid, false);
    });

    it('trims leading/trailing spaces and accepts valid email', () => {
      assert.strictEqual(validation.validateEmail('  lab.staff+01@abclabs.in  ').valid, true);
    });

    it('rejects email exceeding backend 150-char limit', () => {
      const longEmail = `${'a'.repeat(145)}@test.com`;
      assert.strictEqual(validation.validateEmail(longEmail).valid, false);
    });
  });

  describe('Password Validation (src/utils/validation.ts)', () => {
    it('login mode requires non-empty password within 128 chars without enforcing registration rules', () => {
      assert.strictEqual(validation.validatePassword('', { isRegistration: false }).valid, false);
      assert.strictEqual(validation.validatePassword('legacy1', { isRegistration: false }).valid, true);
      assert.strictEqual(
        validation.validatePassword('a'.repeat(129), { isRegistration: false }).valid,
        false
      );
    });

    it('registration mode enforces 8-128 chars, character classes, and rejects weak/identity passwords without trimming', () => {
      assert.strictEqual(validation.validatePassword('weak', { isRegistration: true }).valid, false);
      assert.strictEqual(validation.validatePassword('NoSpecial123', { isRegistration: true }).valid, false);
      assert.strictEqual(
        validation.validatePassword('Pass@123', { isRegistration: true }).valid,
        false
      );
      assert.strictEqual(
        validation.validatePassword('Priya@2026!', {
          isRegistration: true,
          email: 'priya.sharma@abchospital.com',
          fullName: 'Priya Sharma',
        }).valid,
        false
      );
      assert.strictEqual(
        validation.validatePassword('Secure@2026!', {
          isRegistration: true,
          email: 'user@example.com',
          fullName: 'Test User',
          phone: '+91 9876543210',
        }).valid,
        true
      );
      assert.strictEqual(
        validation.validateConfirmPassword('Secure@2026!', 'Secure@2026! ').valid,
        false
      );
    });
  });

  describe('Date & File Validation (src/utils/validation.ts)', () => {
    it('blocks future birth dates and past appointment dates', () => {
      assert.strictEqual(validation.validatePastDate('2099-01-01', 'Date of birth').valid, false);
      assert.strictEqual(validation.validatePastDate('1995-05-14', 'Date of birth').valid, true);
      assert.strictEqual(validation.validateFutureDate('2020-01-01', 'Appointment date').valid, false);
    });

    it('validates allowed medical file extensions and 25 MB limit', () => {
      assert.strictEqual(validation.validateMedicalFile({ name: 'cbc_report.pdf', size: 1024 }).valid, true);
      assert.strictEqual(validation.validateMedicalFile({ name: 'malware.exe', size: 1024 }).valid, false);
      assert.strictEqual(
        validation.validateMedicalFile({ name: 'scan.dcm', size: 26 * 1024 * 1024 }).valid,
        false
      );
    });
  });

  describe('Role Normalization & Route Mapping (src/services/apiClient.ts)', () => {
    it('normalizes all four backend roles accurately and rejects unknown roles', () => {
      assert.strictEqual(apiClient.normalizeUserRole('PATIENT'), 'patient');
      assert.strictEqual(apiClient.normalizeUserRole('ROLE_DOCTOR'), 'doctor');
      assert.strictEqual(apiClient.normalizeUserRole('LABORATORY'), 'laboratory');
      assert.strictEqual(apiClient.normalizeUserRole('ADMIN'), 'admin');
      assert.strictEqual(apiClient.normalizeUserRole('ADMINISTRATOR'), 'admin');
      assert.strictEqual(apiClient.normalizeUserRole('UNKNOWN_ROLE'), null);
      assert.strictEqual(apiClient.normalizeUserRole(null), null);
    });

    it('maps every role to its exact login and dashboard routes', () => {
      assert.strictEqual(apiClient.getLoginPathForRole('patient'), '/auth/user/login/patient');
      assert.strictEqual(apiClient.getLoginPathForRole('doctor'), '/auth/user/login/doctor');
      assert.strictEqual(apiClient.getLoginPathForRole('laboratory'), '/auth/user/login/laboratory');
      assert.strictEqual(apiClient.getLoginPathForRole('admin'), '/auth/admin/login');

      assert.strictEqual(apiClient.getDashboardPathForRole('patient'), '/patient/dashboard');
      assert.strictEqual(apiClient.getDashboardPathForRole('doctor'), '/doctor/dashboard');
      assert.strictEqual(apiClient.getDashboardPathForRole('laboratory'), '/laboratory/dashboard');
      assert.strictEqual(apiClient.getDashboardPathForRole('admin'), '/admin/dashboard');
    });

    it('detects expired JWT tokens', () => {
      const makeJwt = (exp) => {
        const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
        const payload = Buffer.from(JSON.stringify({ sub: 'lab@abclabs.in', exp })).toString('base64url');
        return `${header}.${payload}.sig`;
      };
      const expiredToken = makeJwt(Math.floor(Date.now() / 1000) - 60);
      const validToken = makeJwt(Math.floor(Date.now() / 1000) + 3600);

      assert.strictEqual(apiClient.isTokenExpired(expiredToken), true);
      assert.strictEqual(apiClient.isTokenExpired(validToken), false);
      assert.strictEqual(apiClient.isTokenExpired('malformed.token'), true);
    });
  });
});
