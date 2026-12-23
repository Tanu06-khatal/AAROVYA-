import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, RegularUserRole } from '../types';
import { mockCurrentUser, mockDoctors } from '../data/mockData';
import {
  IS_BACKEND_CONFIGURED,
  SESSION_EXPIRED_EVENT,
  apiRequest,
  ApiError,
  clearStoredAuthKeys,
  extractRoleFromAuthPayload,
  isTokenExpired,
  normalizeUserRole,
  persistAuthSession,
  readStoredSession,
} from '../services/apiClient';

interface RegisterData {
  name: string;
  email: string;
  phone: string;
  role: RegularUserRole;
  password: string;
}

export interface ProfileSetupData {
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  specialization?: string;
  qualification?: string;
  medicalRegistrationNumber?: string;
  yearsOfExperience?: number;
  clinicAddress?: string;
  laboratoryName?: string;
  registrationNumber?: string;
  laboratoryAddress?: string;
  contactPerson?: string;
}

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  login: (
    email: string,
    password: string,
    expectedRole: RegularUserRole,
    rememberMe?: boolean
  ) => Promise<User>;
  loginAdmin: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<User>;
  register: (accountData: RegisterData) => Promise<User>;
  completeProfile: (
    profileData: ProfileSetupData,
    updateExistingProfile: boolean
  ) => Promise<boolean>;
  logout: () => void;
  updateUserProfile: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface StoredDemoRecord extends User {
  passwordHash?: string;
}

function hashDemoCredential(input: string): string {
  // Lightweight deterministic digest for standalone demo mode only (never used when backend is active)
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16)}-${(h1 >>> 0).toString(16)}`;
}

const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  patient: 'Patient',
  doctor: 'Doctor',
  laboratory: 'Laboratory Staff',
  admin: 'Administrator',
};

const PROFILE_ENDPOINT_BY_ROLE: Record<UserRole, string> = {
  patient: '/api/patient-profiles/me',
  doctor: '/api/doctor-profiles/me',
  laboratory: '/api/laboratory-profiles/me',
  admin: '/api/users',
};

function getInitialAuthState(): { user: User | null; role: UserRole | null; rememberMe: boolean } {
  const { userJson, token, rememberMe } = readStoredSession();
  if (!userJson) {
    return { user: null, role: null, rememberMe: false };
  }
  if (token && isTokenExpired(token)) {
    clearStoredAuthKeys(false);
    return { user: null, role: null, rememberMe: false };
  }
  try {
    const parsed = JSON.parse(userJson) as User;
    const normalizedRole = normalizeUserRole(parsed?.role);
    if (parsed && typeof parsed === 'object' && normalizedRole) {
      return {
        user: { ...parsed, role: normalizedRole },
        role: normalizedRole,
        rememberMe,
      };
    }
  } catch {
    clearStoredAuthKeys(false);
  }
  return { user: null, role: null, rememberMe: false };
}

async function verifyRoleWithBackendEndpoint(expectedRole: UserRole, token: string): Promise<boolean> {
  try {
    await apiRequest(PROFILE_ENDPOINT_BY_ROLE[expectedRole], {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      skipAuth: true,
    });
    return true;
  } catch (err) {
    if (err instanceof ApiError) {
      // 404 means the user passed @PreAuthorize(hasRole(...)) on the backend, profile just hasn't been created yet
      if (err.status === 404) return true;
      if (err.status === 403) return false;
      if (err.status === 401) throw err;
    }
    return false;
  }
}

async function hasExistingRoleProfile(role: RegularUserRole, token: string): Promise<boolean> {
  try {
    const profile = await apiRequest<unknown>(PROFILE_ENDPOINT_BY_ROLE[role], {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      skipAuth: true,
    });
    return typeof profile === 'object' && profile !== null && !Array.isArray(profile);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return false;
    throw err;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = getInitialAuthState();
  const [user, setUser] = useState<User | null>(initial.user);
  const [role, setRole] = useState<UserRole | null>(initial.role);
  const [rememberSession, setRememberSession] = useState<boolean>(initial.rememberMe);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);

  const logout = useCallback(() => {
    clearStoredAuthKeys(true);
    setUser(null);
    setRole(null);
    document.documentElement.removeAttribute('data-theme');
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      clearStoredAuthKeys(true);
      setUser(null);
      setRole(null);
      document.documentElement.removeAttribute('data-theme');
      setSessionExpiredMessage('Your session has expired. Please sign in again.');
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  const login = async (
    email: string,
    password: string,
    expectedRole: RegularUserRole,
    rememberMe = false
  ): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase();
    const validatedExpectedRole = normalizeUserRole(expectedRole);

    if (!validatedExpectedRole || validatedExpectedRole === 'admin') {
      throw new Error('Please select a valid user role before signing in.');
    }
    if (!cleanEmail || !password) {
      throw new Error('Email address and password are required.');
    }

    if (IS_BACKEND_CONFIGURED) {
      const response = await apiRequest<Record<string, unknown>>('/api/auth/login', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const token = typeof response.token === 'string' ? response.token : null;
      if (!token) {
        throw new Error('Authentication failed. Missing session token.');
      }

      let authenticatedRole = extractRoleFromAuthPayload(response, token);

      if (!authenticatedRole) {
        const hasExpectedRole = await verifyRoleWithBackendEndpoint(validatedExpectedRole, token);
        if (!hasExpectedRole) {
          throw new Error(
            `This account does not have ${ROLE_DISPLAY_NAMES[validatedExpectedRole]} access. Please sign in using your assigned role portal.`
          );
        }
        authenticatedRole = validatedExpectedRole;
      } else if (authenticatedRole !== validatedExpectedRole) {
        throw new Error(
          `Your account belongs to the ${ROLE_DISPLAY_NAMES[authenticatedRole]} portal. Please sign in on the ${ROLE_DISPLAY_NAMES[authenticatedRole]} login page.`
        );
      }

      const finalUser: User = {
        id: String(response.userId ?? cleanEmail),
        name: String(response.fullName ?? response.name ?? cleanEmail.split('@')[0]),
        email: String(response.email ?? cleanEmail),
        phone: typeof response.mobileNumber === 'string' ? response.mobileNumber : '',
        role: authenticatedRole,
        isProfileComplete: await hasExistingRoleProfile(authenticatedRole, token),
      };

      setSessionExpiredMessage(null);
      setRememberSession(rememberMe);
      setRole(authenticatedRole);
      setUser(finalUser);
      persistAuthSession(JSON.stringify(finalUser), authenticatedRole, token, rememberMe);
      return finalUser;
    }

    // Standalone / Development Demo Mode (only active when VITE_API_BASE_URL is empty)
    if (cleanEmail === 'admin@aarovya.health') {
      throw new Error('Administrator accounts must sign in through the dedicated Administrator Sign In page.');
    }

    let registeredUsers: StoredDemoRecord[] = [];
    try {
      registeredUsers = JSON.parse(localStorage.getItem('aarovya_registered_users') || '[]');
    } catch {
      registeredUsers = [];
    }

    const registeredMatch = registeredUsers.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    let matchedUser: User | null = null;
    let authenticatedRole: UserRole | null = null;

    if (registeredMatch) {
      if (registeredMatch.passwordHash && registeredMatch.passwordHash !== hashDemoCredential(password)) {
        throw new Error('Invalid email address or password.');
      }
      authenticatedRole = normalizeUserRole(registeredMatch.role);
      const { passwordHash: _ignored, ...cleanUser } = registeredMatch;
      matchedUser = cleanUser;
    } else if (cleanEmail === 'patient1@aarovya.health') {
      authenticatedRole = 'patient';
      matchedUser = { ...mockCurrentUser, role: 'patient', isProfileComplete: true };
    } else if (
      cleanEmail === 'priya.sharma@abchospital.com' ||
      cleanEmail === 'amit.verma@careclinic.com'
    ) {
      const doc = mockDoctors.find((d) => d.email.toLowerCase() === cleanEmail) || mockDoctors[0];
      authenticatedRole = 'doctor';
      matchedUser = { ...doc, role: 'doctor', isProfileComplete: true };
    } else if (cleanEmail === 'central@abclabs.in') {
      authenticatedRole = 'laboratory';
      matchedUser = {
        id: 'lab-001',
        name: 'ABC Diagnostics Lab',
        email: 'central@abclabs.in',
        phone: '+91 20 6789 0123',
        role: 'laboratory',
        facilityName: 'ABC Diagnostics Central Lab',
        licenseNumber: 'NABL-LAB-9041',
        isProfileComplete: true,
        department: 'Pathology & Biochemistry',
      };
    }

    if (!matchedUser || !authenticatedRole) {
      throw new Error('Invalid email address or password.');
    }

    if (authenticatedRole !== validatedExpectedRole) {
      throw new Error(
        `This account belongs to the ${ROLE_DISPLAY_NAMES[authenticatedRole]} portal. Please use the ${ROLE_DISPLAY_NAMES[authenticatedRole]} sign-in page.`
      );
    }

    setSessionExpiredMessage(null);
    setRememberSession(rememberMe);
    setRole(authenticatedRole);
    setUser(matchedUser);
    persistAuthSession(JSON.stringify(matchedUser), authenticatedRole, null, rememberMe);
    return matchedUser;
  };

  const loginAdmin = async (
    email: string,
    password: string,
    rememberMe = false
  ): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Administrator email address and password are required.');
    }

    if (IS_BACKEND_CONFIGURED) {
      const response = await apiRequest<Record<string, unknown>>('/api/auth/login', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const token = typeof response.token === 'string' ? response.token : null;
      if (!token) {
        throw new Error('Authentication failed. Missing session token.');
      }

      let authenticatedRole = extractRoleFromAuthPayload(response, token);
      if (!authenticatedRole) {
        const isAdmin = await verifyRoleWithBackendEndpoint('admin', token);
        if (!isAdmin) {
          throw new Error('Access denied. This portal is restricted to authorized system administrators.');
        }
        authenticatedRole = 'admin';
      } else if (authenticatedRole !== 'admin') {
        throw new Error('Access denied. This portal is restricted to authorized system administrators.');
      }

      const adminUser: User = {
        id: String(response.userId ?? 'adm-001'),
        name: String(response.fullName ?? 'System Administrator'),
        email: String(response.email ?? cleanEmail),
        phone: '',
        role: 'admin',
        isProfileComplete: true,
      };

      setSessionExpiredMessage(null);
      setRememberSession(rememberMe);
      setRole('admin');
      setUser(adminUser);
      persistAuthSession(JSON.stringify(adminUser), 'admin', token, rememberMe);
      return adminUser;
    }

    // Standalone / Development Demo Mode
    if (cleanEmail !== 'admin@aarovya.health') {
      throw new Error('Invalid administrator email address or password.');
    }

    const adminUser: User = {
      id: 'adm-001',
      name: 'System Administrator',
      email: 'admin@aarovya.health',
      phone: '+91 99999 88888',
      role: 'admin',
      facilityName: 'AAROVYA Governance Console',
      isProfileComplete: true,
      department: 'IT & Clinical Governance',
    };

    setSessionExpiredMessage(null);
    setRememberSession(rememberMe);
    setRole('admin');
    setUser(adminUser);
    persistAuthSession(JSON.stringify(adminUser), 'admin', null, rememberMe);
    return adminUser;
  };

  const register = async (accountData: RegisterData): Promise<User> => {
    const normalizedRole = normalizeUserRole(accountData.role);
    if (!normalizedRole || normalizedRole === 'admin') {
      throw new Error('Administrator accounts cannot be created through public registration.');
    }

    const cleanEmail = accountData.email.trim().toLowerCase();
    const cleanName = accountData.name.trim();
    const cleanPhone = accountData.phone.trim();

    if (IS_BACKEND_CONFIGURED) {
      const backendRoleParam = normalizedRole.toUpperCase();
      const response = await apiRequest<Record<string, unknown>>(
        `/api/auth/register?roleName=${encodeURIComponent(backendRoleParam)}`,
        {
          method: 'POST',
          skipAuth: true,
          body: JSON.stringify({
            fullName: cleanName,
            email: cleanEmail,
            mobileNumber: cleanPhone,
            password: accountData.password,
          }),
        }
      );

      const token = typeof response.token === 'string' ? response.token : null;
      const newUser: User = {
        id: String(response.userId ?? `usr-${Date.now()}`),
        name: String(response.fullName ?? cleanName),
        email: String(response.email ?? cleanEmail),
        phone: cleanPhone,
        role: normalizedRole,
        isProfileComplete: false,
      };

      setSessionExpiredMessage(null);
      setRememberSession(false);
      setRole(normalizedRole);
      setUser(newUser);
      persistAuthSession(JSON.stringify(newUser), normalizedRole, token, false);
      return newUser;
    }

    // Standalone / Development Demo Mode
    let registered: StoredDemoRecord[] = [];
    try {
      registered = JSON.parse(localStorage.getItem('aarovya_registered_users') || '[]');
    } catch {
      registered = [];
    }

    const emailTaken =
      cleanEmail === 'patient1@aarovya.health' ||
      cleanEmail === 'priya.sharma@abchospital.com' ||
      cleanEmail === 'amit.verma@careclinic.com' ||
      cleanEmail === 'central@abclabs.in' ||
      cleanEmail === 'admin@aarovya.health' ||
      registered.some((u) => u.email?.toLowerCase() === cleanEmail);

    if (emailTaken) {
      throw new Error('This email address is already registered.');
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: normalizedRole,
      isProfileComplete: false,
    };

    const storedRecord: StoredDemoRecord = {
      ...newUser,
      passwordHash: hashDemoCredential(accountData.password),
    };

    registered.push(storedRecord);
    localStorage.setItem('aarovya_registered_users', JSON.stringify(registered));

    setSessionExpiredMessage(null);
    setRememberSession(false);
    setRole(normalizedRole);
    setUser(newUser);
    persistAuthSession(JSON.stringify(newUser), normalizedRole, null, false);
    return newUser;
  };

  const completeProfile = async (
    profileData: ProfileSetupData,
    updateExistingProfile: boolean
  ): Promise<boolean> => {
    if (!user || !role) return false;
    if (!IS_BACKEND_CONFIGURED) {
      const demoUser: User = {
        ...user,
        role,
        isProfileComplete: true,
      };
      setUser(demoUser);
      persistAuthSession(JSON.stringify(demoUser), role, null, rememberSession);
      return true;
    }

    let payload: Record<string, string | number | undefined>;
    switch (role) {
      case 'patient':
        payload = {
          dateOfBirth: profileData.dateOfBirth,
          gender: profileData.gender,
          bloodGroup: profileData.bloodGroup,
          address: profileData.address,
          emergencyContact: profileData.emergencyContact,
        };
        break;
      case 'doctor':
        payload = {
          specialization: profileData.specialization,
          qualification: profileData.qualification,
          medicalRegistrationNumber: profileData.medicalRegistrationNumber,
          yearsOfExperience: profileData.yearsOfExperience,
          clinicAddress: profileData.clinicAddress,
        };
        break;
      case 'laboratory':
        payload = {
          laboratoryName: profileData.laboratoryName,
          registrationNumber: profileData.registrationNumber,
          laboratoryAddress: profileData.laboratoryAddress,
          contactPerson: profileData.contactPerson,
        };
        break;
      case 'admin':
        throw new Error('Administrator accounts do not use role profile setup.');
    }

    await apiRequest(PROFILE_ENDPOINT_BY_ROLE[role], {
      method: updateExistingProfile ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });

    const updatedUser: User = {
      ...user,
      role,
      isProfileComplete: true,
    };
    setUser(updatedUser);
    const { token } = readStoredSession();
    persistAuthSession(JSON.stringify(updatedUser), role, token, rememberSession);
    return true;
  };

  const updateUserProfile = (data: Partial<User>) => {
    if (!user || !role) return;
    const updated: User = {
      ...user,
      ...data,
      role,
    };
    setUser(updated);
    const { token } = readStoredSession();
    persistAuthSession(JSON.stringify(updated), role, token, rememberSession);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: Boolean(user && role),
        sessionExpiredMessage,
        clearSessionExpiredMessage,
        login,
        loginAdmin,
        register,
        completeProfile,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
