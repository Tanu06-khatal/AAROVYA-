import React, { useState, useRef } from 'react';
import './RegisterPage.css';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AuthLayout } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { RegularUserRole } from '../../types';
import { useNotifications } from '../../context/NotificationContext';
import {
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  User,
  Mail,
  Phone,
  Lock,
  Stethoscope,
  FlaskConical,
  Building2,
  FileText,
  MapPin,
  Calendar,
} from 'lucide-react';
import {
  validateFullName,
  validateEmail,
  validatePhone,
  validatePassword,
  validateConfirmPassword,
  focusFirstInvalidField,
} from '../../utils/validation';
import { getDashboardPathForRole } from '../../services/apiClient';

interface RegisterErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  agreed?: string;
  dob?: string;
  regNumber?: string;
  specialization?: string;
  hospital?: string;
  labType?: string;
  address?: string;
}

const ROLE_BRANDING: Record<RegularUserRole, {
  title: string;
  subtitle: string;
  brandingTitle: string;
  brandingSubtitle: string;
  badge: string;
  icon: React.ReactNode;
}> = {
  patient: {
    title: 'Create Patient Account',
    subtitle: 'Register to manage your personal health records and appointments.',
    brandingTitle: 'Your Personal Digital Health Locker',
    brandingSubtitle: 'Organize medical records, manage appointments, and control who can view your health information.',
    badge: 'Patient Registration',
    icon: <User className="w-4 h-4" />,
  },
  doctor: {
    title: 'Create Doctor Account',
    subtitle: 'Register to access your clinical workspace and manage patient care.',
    brandingTitle: 'Organized Clinical Workspace',
    brandingSubtitle: 'Manage appointments, clinical documentation, prescriptions, and authorized patient records.',
    badge: 'Doctor Registration',
    icon: <Stethoscope className="w-4 h-4" />,
  },
  laboratory: {
    title: 'Create Laboratory Account',
    subtitle: 'Register to manage diagnostic orders and publish verified lab reports.',
    brandingTitle: 'Diagnostic Operations & Reporting',
    brandingSubtitle: 'Coordinate diagnostic requisitions, specimen tracking, result validation, and report delivery.',
    badge: 'Laboratory Registration',
    icon: <FlaskConical className="w-4 h-4" />,
  },
};

export const RegisterPage: React.FC = () => {
  const { role: urlRole } = useParams<{ role?: string }>();
  const isValidRole = urlRole === 'patient' || urlRole === 'doctor' || urlRole === 'laboratory';
  const role: RegularUserRole = isValidRole ? urlRole : 'patient';

  // Core fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Patient-specific
  const [dob, setDob] = useState('');

  // Doctor-specific
  const [regNumber, setRegNumber] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [hospital, setHospital] = useState('');

  // Lab-specific
  const [labType, setLabType] = useState('');
  const [address, setAddress] = useState('');

  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const { register, isAuthenticated, user } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  if (!isValidRole) {
    return <Navigate to="/auth/user/roles" replace />;
  }

  const branding = ROLE_BRANDING[role];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setFormError('');
    const trimmedEmail = email.trim();
    const nextErrors: RegisterErrors = {};

    // Core validations
    const nameRes = validateFullName(name, true);
    const emailRes = validateEmail(trimmedEmail, true);
    const phoneRes = validatePhone(phone, true);
    const passRes = validatePassword(password, {
      isRegistration: true,
      email: trimmedEmail,
      fullName: name,
      phone,
    });
    const confirmRes = validateConfirmPassword(password, confirmPassword);

    if (!nameRes.valid) nextErrors.name = nameRes.error;
    if (!emailRes.valid) nextErrors.email = emailRes.error;
    if (!phoneRes.valid) nextErrors.phone = phoneRes.error;
    if (!passRes.valid) nextErrors.password = passRes.error;
    if (!confirmRes.valid) nextErrors.confirmPassword = confirmRes.error;
    if (!agreed) nextErrors.agreed = 'Please accept the Terms of Service to continue.';

    // Role-specific validations
    if (role === 'patient') {
      if (!dob) nextErrors.dob = 'Date of birth is required.';
    }
    if (role === 'doctor') {
      if (!regNumber.trim()) nextErrors.regNumber = 'Medical registration number is required.';
      if (!specialization.trim()) nextErrors.specialization = 'Specialization is required.';
      if (!hospital.trim()) nextErrors.hospital = 'Hospital or clinic name is required.';
    }
    if (role === 'laboratory') {
      if (!regNumber.trim()) nextErrors.regNumber = 'Lab registration number is required.';
      if (!labType) nextErrors.labType = 'Lab type is required.';
      if (!address.trim()) nextErrors.address = 'Lab address is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      focusFirstInvalidField(formRef.current);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      await register({ name: name.trim(), email: trimmedEmail, phone: phone.trim(), role, password });
      setIsLoading(false);
      showToast('Account created. Complete your profile to open your portal.', 'success');
      const registrationDetails =
        role === 'patient'
          ? { dateOfBirth: dob }
          : role === 'doctor'
          ? {
              medicalRegistrationNumber: regNumber.trim(),
              specialization: specialization.trim(),
            }
          : {
              registrationNumber: regNumber.trim(),
              laboratoryAddress: address.trim(),
            };
      navigate('/profile/setup', {
        replace: true,
        state: { registrationDetails },
      });
    } catch (err: unknown) {
      setIsLoading(false);
      setFormError(
        err instanceof Error && err.message
          ? err.message
          : 'Registration failed. Please verify your details and try again.'
      );
    }
  };

  const clearErr = (field: keyof RegisterErrors) =>
    setFieldErrors((p) => ({ ...p, [field]: undefined }));

  return (
    <AuthLayout
      role={role}
      roleBadge={branding.badge}
      formMaxWidth="lg"
      title={branding.title}
      subtitle={branding.subtitle}
      brandingTitle={branding.brandingTitle}
      brandingSubtitle={branding.brandingSubtitle}
      centeredRegistration
      headerContent={
        <div className={`auth-registration-badge inline-flex items-center gap-2 px-3 py-1 rounded-full border font-semibold text-[13px]
            ${role === 'patient' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : ''}
            ${role === 'doctor' ? 'bg-sky-50 border-sky-300 text-sky-800' : ''}
            ${role === 'laboratory' ? 'bg-orange-50 border-orange-300 text-orange-800' : ''}
          `}>
          <span aria-hidden="true">{branding.icon}</span>
          <span>{branding.badge}</span>
        </div>
      }
    >
      {formError && (
        <div role="alert" className="auth-registration-form-error mb-4 p-3 rounded-lg bg-rose-50 border border-rose-300 text-danger text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <form ref={formRef} onSubmit={handleRegister} noValidate className="auth-registration-form">

        {/* Full Name */}
        <div className="auth-registration-fullname">
          <label htmlFor="reg-name" className="type-form-label block mb-1.5">
            Full Name <span className="text-danger">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              id="reg-name" name="name" type="text" autoComplete="name"
              maxLength={100} required value={name}
              onChange={(e) => { setName(e.target.value); clearErr('name'); }}
              aria-invalid={!!fieldErrors.name}
              placeholder="Enter your full name"
              className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.name ? 'border-danger' : ''}`}
            />
          </div>
          {fieldErrors.name && (
            <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />{fieldErrors.name}
            </p>
          )}
        </div>

        {/* Email + Phone */}
        <div className="auth-registration-contact">
          <div>
            <label htmlFor="reg-email" className="type-form-label block mb-1.5">
              Email Address <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="reg-email" name="email" type="email" autoComplete="email"
                maxLength={150} required value={email}
                onChange={(e) => { setEmail(e.target.value); clearErr('email'); }}
                onBlur={() => { if (email) setEmail(email.trim()); }}
                placeholder="Enter your email address"
                className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.email ? 'border-danger' : ''}`}
              />
            </div>
            {fieldErrors.email && (
              <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />{fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-phone" className="type-form-label block mb-1.5">
              Mobile Number <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="reg-phone" name="phone" type="tel" autoComplete="tel"
                maxLength={15} required value={phone}
                onChange={(e) => { setPhone(e.target.value); clearErr('phone'); }}
                placeholder="+91 9876543210"
                className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.phone ? 'border-danger' : ''}`}
              />
            </div>
            {fieldErrors.phone && (
              <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />{fieldErrors.phone}
              </p>
            )}
          </div>
        </div>

        {/* PATIENT: Date of Birth */}
        {role === 'patient' && (
          <div className="auth-registration-role-fields">
            <label htmlFor="reg-dob" className="type-form-label block mb-1.5">
              Date of Birth <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="reg-dob" name="dob" type="date" required value={dob}
                onChange={(e) => { setDob(e.target.value); clearErr('dob'); }}
                max={new Date().toISOString().split('T')[0]}
                className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.dob ? 'border-danger' : ''}`}
              />
            </div>
            {fieldErrors.dob && (
              <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />{fieldErrors.dob}
              </p>
            )}
          </div>
        )}

        {/* DOCTOR: Reg Number + Specialization + Hospital */}
        {role === 'doctor' && (
          <>
            <div className="auth-registration-role-pair">
              <div>
                <label htmlFor="reg-regnumber" className="type-form-label block mb-1.5">
                  Medical Registration No. <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="reg-regnumber" type="text" required value={regNumber}
                    onChange={(e) => { setRegNumber(e.target.value); clearErr('regNumber'); }}
                    placeholder="e.g. MCI-12345"
                    className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.regNumber ? 'border-danger' : ''}`}
                  />
                </div>
                {fieldErrors.regNumber && (
                  <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.regNumber}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="reg-spec" className="type-form-label block mb-1.5">
                  Specialization <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <Stethoscope className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="reg-spec" type="text" required value={specialization}
                    onChange={(e) => { setSpecialization(e.target.value); clearErr('specialization'); }}
                    placeholder="e.g. Cardiology"
                    className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.specialization ? 'border-danger' : ''}`}
                  />
                </div>
                {fieldErrors.specialization && (
                  <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.specialization}
                  </p>
                )}
              </div>
            </div>
            <div className="auth-registration-secondary-field">
              <label htmlFor="reg-hospital" className="type-form-label block mb-1.5">
                Hospital / Clinic Name <span className="text-danger">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="reg-hospital" type="text" required value={hospital}
                  onChange={(e) => { setHospital(e.target.value); clearErr('hospital'); }}
                  placeholder="Enter hospital or clinic name"
                  className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.hospital ? 'border-danger' : ''}`}
                />
              </div>
              {fieldErrors.hospital && (
                <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.hospital}
                </p>
              )}
            </div>
          </>
        )}

        {/* LAB: Reg Number + Lab Type + Address */}
        {role === 'laboratory' && (
          <>
            <div className="auth-registration-role-pair">
              <div>
                <label htmlFor="reg-labreg" className="type-form-label block mb-1.5">
                  Lab Registration No. <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="reg-labreg" type="text" required value={regNumber}
                    onChange={(e) => { setRegNumber(e.target.value); clearErr('regNumber'); }}
                    placeholder="e.g. LAB-98765"
                    className={`aarovya-input pl-10 pr-3.5 ${fieldErrors.regNumber ? 'border-danger' : ''}`}
                  />
                </div>
                {fieldErrors.regNumber && (
                  <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.regNumber}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="reg-labtype" className="type-form-label block mb-1.5">
                  Lab Type <span className="text-danger">*</span>
                </label>
                <select
                  id="reg-labtype" required value={labType}
                  onChange={(e) => { setLabType(e.target.value); clearErr('labType'); }}
                  className={`aarovya-input px-3.5 ${fieldErrors.labType ? 'border-danger' : ''}`}
                >
                  <option value="">Select lab type</option>
                  <option value="pathology">Pathology</option>
                  <option value="radiology">Radiology</option>
                  <option value="microbiology">Microbiology</option>
                  <option value="biochemistry">Biochemistry</option>
                  <option value="other">Other</option>
                </select>
                {fieldErrors.labType && (
                  <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.labType}
                  </p>
                )}
              </div>
            </div>
            <div className="auth-registration-secondary-field">
              <label htmlFor="reg-address" className="type-form-label block mb-1.5">
                Lab Address <span className="text-danger">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5 pointer-events-none" aria-hidden="true" />
                <textarea
                  id="reg-address" required rows={3} value={address}
                  onChange={(e) => { setAddress(e.target.value); clearErr('address'); }}
                  placeholder="Enter complete lab address"
                  className={`aarovya-input pl-10 pr-3.5 py-2.5 resize-none ${fieldErrors.address ? 'border-danger' : ''}`}
                />
              </div>
              {fieldErrors.address && (
                <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.address}
                </p>
              )}
            </div>
          </>
        )}

        {/* Password + Confirm */}
        <div className="auth-registration-passwords">
          <div>
            <label htmlFor="reg-password" className="type-form-label block mb-1.5">
              Password <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="reg-password" name="new-password" type={showPassword ? 'text' : 'password'}
                autoComplete="new-password" maxLength={72} required value={password}
                onChange={(e) => { setPassword(e.target.value); clearErr('password'); }}
                placeholder="Min 8 characters"
                className={`aarovya-input pl-10 pr-10 ${fieldErrors.password ? 'border-danger' : ''}`}
              />
              <button
                type="button" onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary p-1.5 rounded-md"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.password}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="type-form-label block mb-1.5">
              Confirm Password <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="reg-confirm" name="confirm-password" type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password" maxLength={72} required value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); clearErr('confirmPassword'); }}
                placeholder="Re-enter password"
                className={`aarovya-input pl-10 pr-10 ${fieldErrors.confirmPassword ? 'border-danger' : ''}`}
              />
              <button
                type="button" onClick={() => setShowConfirmPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary p-1.5 rounded-md"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        <div className="auth-registration-form-actions">
          {/* Terms */}
          <div className="auth-registration-terms">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox" checked={agreed}
                onChange={(e) => { setAgreed(e.target.checked); clearErr('agreed'); }}
                className="mt-0.5 rounded text-primary focus:ring-primary h-4 w-4 border-slate-300 cursor-pointer"
              />
              <span className="text-[13px] text-textSecondary leading-snug">
                I agree to the AAROVYA Terms of Service and Privacy Policy for managing my healthcare records.
              </span>
            </label>
            {fieldErrors.agreed && (
              <p role="alert" className="type-form-error mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{fieldErrors.agreed}
              </p>
            )}
          </div>

          <button
            type="submit" disabled={isLoading}
            className="auth-registration-submit aarovya-btn aarovya-btn--primary aarovya-btn--md aarovya-btn--auth bg-primary hover:bg-primary-hover text-white"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>
                  {role === 'patient' && 'Create Patient Account'}
                  {role === 'doctor' && 'Create Doctor Account'}
                  {role === 'laboratory' && 'Create Laboratory Account'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="auth-registration-links mt-5 pt-4 border-t border-borderLight flex flex-wrap items-center justify-between gap-3 text-sm text-textSecondary">
        <div>
          Already have an account?{' '}
          <Link to={`/auth/user/login/${role}`} className="font-bold text-primary hover:underline">
            Sign In
          </Link>
        </div>
        <Link
          to="/auth/user/roles"
          className="text-sm font-semibold text-textPrimary hover:text-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderLight hover:border-primary/40 bg-background transition-colors"
        >
          ← Change Role
        </Link>
      </div>
    </AuthLayout>
  );
};
