/**
 * Centralized Validation Utilities for AAROVYA Healthcare Platform
 * Enforces consistent client-side validation aligned with Spring Boot backend constraints.
 */

export const EMAIL_MAX_LENGTH = 150;
export const NAME_MAX_LENGTH = 100;
export const PHONE_MAX_LENGTH = 15;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const ALLOWED_MEDICAL_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'dcm'] as const;

const COMMON_WEAK_PASSWORDS = new Set([
  'password',
  'password123',
  'password@123',
  '12345678',
  '123456789',
  '1234567890',
  'qwerty123',
  'qwerty@123',
  'admin123',
  'admin@123',
  'aarovya123',
  'aarovya@123',
  'welcome123',
  'letmein123',
  'pass@123',
]);

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

/**
 * Reusable email validation:
 * - Trims accidental leading/trailing spaces
 * - Rejects internal whitespace, consecutive/edge dots, and invalid domain syntax
 * - Respects backend max length (150)
 * - Allows standard RFC-style emails without overly restrictive rules
 */
export function validateEmail(rawEmail: string, required = true): ValidationResult {
  const trimmed = rawEmail.trim();
  if (!trimmed) {
    return required ? { valid: false, error: 'Email address is required.' } : { valid: true };
  }
  if (trimmed.length > EMAIL_MAX_LENGTH) {
    return { valid: false, error: `Email address must not exceed ${EMAIL_MAX_LENGTH} characters.` };
  }
  if (/\s/.test(trimmed) || trimmed.includes('..')) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  const parts = trimmed.split('@');
  if (parts.length !== 2) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  const [local, domain] = parts;
  if (
    !local ||
    !domain ||
    local.length > 64 ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.startsWith('-') ||
    domain.endsWith('-')
  ) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  const domainLabels = domain.split('.');
  if (
    domainLabels.length < 2 ||
    domainLabels.some((lbl) => !lbl || !/^[A-Za-z0-9-]+$/.test(lbl) || lbl.startsWith('-') || lbl.endsWith('-')) ||
    domainLabels[domainLabels.length - 1].length < 2
  ) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  return { valid: true };
}

/**
 * Evaluates password strength without modifying or trimming the password.
 */
export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;
  let score: 0 | 1 | 2 | 3 | 4 = 0;
  let label: PasswordStrength['label'] = 'Too weak';

  if (password.length === 0) {
    score = 0;
    label = 'Too weak';
  } else if (passedCount <= 2 || !checks.minLength) {
    score = 1;
    label = 'Weak';
  } else if (passedCount === 3) {
    score = 2;
    label = 'Fair';
  } else if (passedCount === 4) {
    score = 3;
    label = 'Good';
  } else {
    score = 4;
    label = 'Strong';
  }

  return { score, label, checks };
}

/**
 * Password validation:
 * - Never trims or modifies the password string
 * - Login requires non-empty password within max length (128) without enforcing new complexity rules
 * - Registration / reset enforces 8–128 chars, character policy, compromised-password & identity checks
 */
export function validatePassword(
  password: string,
  options: { isRegistration?: boolean; email?: string; fullName?: string; phone?: string } = {}
): ValidationResult {
  if (!password) {
    return { valid: false, error: 'Password is required.' };
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return { valid: false, error: `Password must not exceed ${PASSWORD_MAX_LENGTH} characters.` };
  }

  if (options.isRegistration) {
    if (password.length < PASSWORD_MIN_LENGTH) {
      return { valid: false, error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.` };
    }
    const { checks } = evaluatePasswordStrength(password);
    if (!checks.hasUpper || !checks.hasLower || !checks.hasNumber || !checks.hasSpecial) {
      return {
        valid: false,
        error: 'Include uppercase, lowercase, a number, and a special character.',
      };
    }

    const lowerPassword = password.toLowerCase();
    if (COMMON_WEAK_PASSWORDS.has(lowerPassword)) {
      return {
        valid: false,
        error: 'This password is too common. Please choose a more secure password.',
      };
    }

    const emailLocal = options.email?.trim().split('@')[0]?.toLowerCase() || '';
    if (emailLocal.length >= 3 && lowerPassword.includes(emailLocal)) {
      return {
        valid: false,
        error: 'Password must not contain parts of your email address.',
      };
    }

    const nameTokens = (options.fullName || '')
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    if (nameTokens.some((token) => lowerPassword.includes(token))) {
      return {
        valid: false,
        error: 'Password must not contain your name.',
      };
    }

    const phoneDigits = (options.phone || '').replace(/\D/g, '');
    if (phoneDigits.length >= 6 && lowerPassword.includes(phoneDigits.slice(-6))) {
      return {
        valid: false,
        error: 'Password must not contain your mobile number.',
      };
    }
  }

  return { valid: true };
}

export function validateConfirmPassword(password: string, confirmPassword: string): ValidationResult {
  if (!confirmPassword) {
    return { valid: false, error: 'Please confirm your password.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match.' };
  }
  return { valid: true };
}

export function validateFullName(rawName: string, required = true): ValidationResult {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return required ? { valid: false, error: 'Full name is required.' } : { valid: true };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Full name must be at least 2 characters.' };
  }
  if (trimmed.length > NAME_MAX_LENGTH) {
    return { valid: false, error: `Full name must not exceed ${NAME_MAX_LENGTH} characters.` };
  }
  return { valid: true };
}

export function validatePhone(rawPhone: string, required = true): ValidationResult {
  const trimmed = rawPhone.trim();
  if (!trimmed) {
    return required ? { valid: false, error: 'Mobile number is required.' } : { valid: true };
  }
  if (trimmed.length > PHONE_MAX_LENGTH) {
    return { valid: false, error: `Mobile number must not exceed ${PHONE_MAX_LENGTH} characters.` };
  }
  const digits = trimmed.replace(/[\s\-()]/g, '');
  if (!/^(\+91)?[6-9]\d{9}$/.test(digits) && !/^\+\d{8,14}$/.test(digits)) {
    return { valid: false, error: 'Enter a valid 10-digit mobile number (e.g. +91 9876543210).' };
  }
  return { valid: true };
}

export function validatePastDate(dateStr: string, label = 'Date', required = true): ValidationResult {
  if (!dateStr) {
    return required ? { valid: false, error: `${label} is required.` } : { valid: true };
  }
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, error: `Enter a valid ${label.toLowerCase()}.` };
  }
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (parsed > today) {
    return { valid: false, error: `${label} cannot be in the future.` };
  }
  return { valid: true };
}

export function validateFutureDate(dateStr: string, label = 'Date', required = true): ValidationResult {
  if (!dateStr) {
    return required ? { valid: false, error: `${label} is required.` } : { valid: true };
  }
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, error: `Enter a valid ${label.toLowerCase()}.` };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsed < today) {
    return { valid: false, error: `${label} cannot be in the past.` };
  }
  return { valid: true };
}

export function validateRequiredText(value: string, label: string, minLength = 1, maxLength = 250): ValidationResult {
  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: false, error: `${label} is required.` };
  }
  if (trimmed.length < minLength) {
    return { valid: false, error: `${label} must be at least ${minLength} characters.` };
  }
  if (trimmed.length > maxLength) {
    return { valid: false, error: `${label} must not exceed ${maxLength} characters.` };
  }
  return { valid: true };
}

export function validateMedicalFile(file: { name: string; size: number } | null): ValidationResult {
  if (!file) {
    return { valid: false, error: 'Please select a medical document file to upload.' };
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_MEDICAL_EXTENSIONS.includes(ext as (typeof ALLOWED_MEDICAL_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: `Unsupported file format. Allowed: ${ALLOWED_MEDICAL_EXTENSIONS.join(', ').toUpperCase()}.`,
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'Selected file appears to be empty.' };
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return { valid: false, error: 'File size exceeds the 25 MB maximum limit.' };
  }
  return { valid: true };
}

/**
 * Focuses the first invalid form control inside a container after validation failure.
 */
export function focusFirstInvalidField(container: HTMLElement | null): void {
  if (!container) return;
  requestAnimationFrame(() => {
    const invalidEl = container.querySelector<HTMLElement>(
      '[aria-invalid="true"], input:invalid, select:invalid, textarea:invalid'
    );
    if (invalidEl) {
      invalidEl.focus();
      invalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}
