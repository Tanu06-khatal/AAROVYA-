import { UserRole } from '../types';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
export const IS_BACKEND_CONFIGURED = Boolean(API_BASE_URL);

const AUTH_USER_KEY = 'aarovya_user';
const AUTH_ROLE_KEY = 'aarovya_role';
const AUTH_TOKEN_KEY = 'aarovya_token';
const AUTH_REMEMBER_KEY = 'aarovya_remember';
const AUTH_LOGGED_OUT_KEY = 'aarovya_logged_out';

export const SESSION_EXPIRED_EVENT = 'aarovya:session-expired';

export class ApiError extends Error {
  status: number;
  code?: string;
  retryAfterSeconds?: number;

  constructor(message: string, status = 0, code?: string, retryAfterSeconds?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function normalizeUserRole(raw: unknown): UserRole | null {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const normalized = normalizeUserRole(item);
      if (normalized) return normalized;
    }
    return null;
  }
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>;
    return normalizeUserRole(obj.roleName ?? obj.role ?? obj.authority ?? obj.name);
  }
  const value = String(raw).trim().toLowerCase().replace(/^role_/, '');
  if (value === 'patient') return 'patient';
  if (value === 'doctor') return 'doctor';
  if (value === 'laboratory' || value === 'lab' || value === 'laboratory_staff') return 'laboratory';
  if (value === 'admin' || value === 'administrator') return 'admin';
  return null;
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'patient':
      return '/patient/dashboard';
    case 'doctor':
      return '/doctor/dashboard';
    case 'laboratory':
      return '/laboratory/dashboard';
    case 'admin':
      return '/admin/dashboard';
  }
}

export function getLoginPathForRole(role: UserRole): string {
  if (role === 'admin') return '/auth/admin/login';
  return `/auth/user/login/${role}`;
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string | null): boolean {
  if (!token) return false;
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds;
}

export function extractRoleFromAuthPayload(data: Record<string, unknown>, token?: string): UserRole | null {
  const directRole =
    normalizeUserRole(data.role) ||
    normalizeUserRole(data.roleName) ||
    normalizeUserRole(data.roles) ||
    normalizeUserRole((data.user as Record<string, unknown> | undefined)?.role) ||
    normalizeUserRole((data.user as Record<string, unknown> | undefined)?.roles);

  if (directRole) return directRole;

  if (token) {
    const claims = decodeJwtPayload(token);
    if (claims) {
      return (
        normalizeUserRole(claims.role) ||
        normalizeUserRole(claims.roles) ||
        normalizeUserRole(claims.authorities)
      );
    }
  }
  return null;
}

export function getStoredToken(): string | null {
  if (sessionStorage.getItem(AUTH_LOGGED_OUT_KEY) === 'true') return null;
  return sessionStorage.getItem(AUTH_TOKEN_KEY) || localStorage.getItem(AUTH_TOKEN_KEY);
}

export function readStoredSession(): { userJson: string | null; token: string | null; rememberMe: boolean } {
  if (sessionStorage.getItem(AUTH_LOGGED_OUT_KEY) === 'true') {
    return { userJson: null, token: null, rememberMe: false };
  }
  const sessionUser = sessionStorage.getItem(AUTH_USER_KEY);
  const sessionToken = sessionStorage.getItem(AUTH_TOKEN_KEY);
  if (sessionUser) {
    return { userJson: sessionUser, token: sessionToken, rememberMe: false };
  }
  const localUser = localStorage.getItem(AUTH_USER_KEY);
  const localToken = localStorage.getItem(AUTH_TOKEN_KEY);
  const rememberMe = localStorage.getItem(AUTH_REMEMBER_KEY) === 'true';
  return { userJson: localUser, token: localToken, rememberMe };
}

export function persistAuthSession(userJson: string, role: UserRole, token: string | null, rememberMe: boolean): void {
  sessionStorage.removeItem(AUTH_LOGGED_OUT_KEY);
  clearStoredAuthKeys(false);

  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(AUTH_USER_KEY, userJson);
  storage.setItem(AUTH_ROLE_KEY, role);
  if (token) {
    storage.setItem(AUTH_TOKEN_KEY, token);
  }
  if (rememberMe) {
    localStorage.setItem(AUTH_REMEMBER_KEY, 'true');
  }
}

export function clearStoredAuthKeys(markLoggedOut = true): void {
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_ROLE_KEY);
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_REMEMBER_KEY);
  sessionStorage.removeItem(AUTH_USER_KEY);
  sessionStorage.removeItem(AUTH_ROLE_KEY);
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  if (markLoggedOut) {
    sessionStorage.setItem(AUTH_LOGGED_OUT_KEY, 'true');
  }
}

function getFriendlyStatusMessage(
  status: number,
  serverMsg?: string,
  retryAfterSeconds?: number
): string {
  switch (status) {
    case 400:
      return serverMsg || 'Invalid request. Please review the entered details.';
    case 401:
      return serverMsg || 'Your session has expired or authentication is required. Please sign in again.';
    case 403:
      return serverMsg || 'Access denied. You do not have permission to perform this action.';
    case 404:
      return serverMsg || 'The requested resource could not be found.';
    case 409:
      return serverMsg || 'A conflicting record already exists.';
    case 422:
      return serverMsg || 'Validation failed. Please check the highlighted fields.';
    case 429:
      if (retryAfterSeconds && retryAfterSeconds > 0) {
        return `Too many attempts. Please wait ${retryAfterSeconds} seconds before trying again.`;
      }
      return serverMsg || 'Too many attempts. Please wait a moment and try again.';
    default:
      if (status >= 500) {
        return 'A server error occurred. Please try again later.';
      }
      return serverMsg || 'Unable to complete the request.';
  }
}

export interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
  skipAuth?: boolean;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError('Backend API URL is not configured.', 0, 'NO_BACKEND');
  }

  const { timeoutMs = 15000, skipAuth = false, headers: customHeaders, ...rest } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const headers = new Headers(customHeaders);
  if (!headers.has('Content-Type') && !(rest.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = getStoredToken();
    if (token) {
      if (isTokenExpired(token)) {
        clearStoredAuthKeys(true);
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
        clearTimeout(timeoutId);
        throw new ApiError('Your session has expired. Please sign in again.', 401, 'TOKEN_EXPIRED');
      }
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.status === 204) {
      return undefined as T;
    }

    let body: Record<string, unknown> | null = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      body = await response.json().catch(() => null);
    } else {
      const text = await response.text().catch(() => '');
      if (text) body = { message: text };
    }

    if (!response.ok) {
      const serverMsg =
        (body && typeof body.message === 'string' && body.message) ||
        (body && typeof body.error === 'string' && body.error) ||
        undefined;

      const rawRetryHeader = response.headers.get('Retry-After');
      const headerRetry = rawRetryHeader ? Number.parseInt(rawRetryHeader, 10) : NaN;
      const bodyRetry =
        body && typeof body.retryAfterSeconds === 'number' ? body.retryAfterSeconds : NaN;
      const retryAfterSeconds = Number.isFinite(headerRetry) && headerRetry > 0
        ? headerRetry
        : Number.isFinite(bodyRetry) && bodyRetry > 0
        ? bodyRetry
        : undefined;

      if (response.status === 401 && !skipAuth) {
        clearStoredAuthKeys(true);
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
      }

      throw new ApiError(
        getFriendlyStatusMessage(response.status, serverMsg, retryAfterSeconds),
        response.status,
        undefined,
        retryAfterSeconds
      );
    }

    return (body ?? undefined) as T;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please try again.', 408, 'TIMEOUT');
    }
    throw new ApiError('Network connection failed. Please verify the backend service is reachable.', 0, 'NETWORK_ERROR');
  }
}
