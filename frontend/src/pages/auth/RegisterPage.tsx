import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { role: urlRole } = useParams<{ role?: string }>();
  const initialRole: RegularUserRole =
    urlRole === 'doctor' ? 'doctor' : urlRole === 'laboratory' ? 'laboratory' : 'patient';

  const [role, setRole] = useState<RegularUserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Validation checks
    if (!name.trim()) {
      setErrorMsg('Please enter your full legal name');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address');
      return;
    }

    if (!phone.trim()) {
      setErrorMsg('Please enter your 10-digit mobile number');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter your password carefully.');
      return;
    }

    if (!agreed) {
      setErrorMsg('You must accept the Clinical Service Terms and Consent to continue.');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        password,
      });

      setIsLoading(false);
      showToast('Account created successfully! Please complete your profile to continue.', 'success');
      navigate('/profile/setup');
    } catch (err: any) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    }
  };

  const roleOptions: { id: RegularUserRole; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'patient',
      label: 'Patient',
      icon: <User className="w-4 h-4" />,
      desc: 'Digital Health Locker',
    },
    {
      id: 'doctor',
      label: 'Doctor',
      icon: <Stethoscope className="w-4 h-4" />,
      desc: 'Clinical Workspace',
    },
    {
      id: 'laboratory',
      label: 'Laboratory',
      icon: <FlaskConical className="w-4 h-4" />,
      desc: 'Diagnostic Testing',
    },
  ];

  return (
    <AuthLayout
      role={role}
      formMaxWidth="lg"
      title="Create Account"
      subtitle="Join AAROVYA to access your unified digital health locker and clinical network."
      brandingTitle="An Intelligent, Unified Healthcare Platform"
      brandingSubtitle="Manage your health records, consult doctors, access laboratory reports and receive AI-powered healthcare assistance — all in one place."
    >
      {/* Account Role Selector */}
      <div className="mb-5">
        <label className="block text-[11px] font-bold text-[#062B49] uppercase tracking-wider mb-2 text-center">
          SELECT YOUR ACCOUNT ROLE
        </label>
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
          {roleOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setRole(opt.id);
                setErrorMsg('');
              }}
              className={`p-2.5 sm:p-3 rounded-2xl text-left transition-all flex flex-col justify-between cursor-pointer ${
                role === opt.id
                  ? 'border-2 border-[#00BFA6] bg-[#00BFA6]/10 shadow-xs'
                  : 'border border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className={role === opt.id ? 'text-[#009C95]' : 'text-slate-500'}>
                  {opt.icon}
                </span>
                <span className="font-bold text-xs text-[#062B49]">{opt.label}</span>
              </div>
              <span className="text-[10px] text-slate-500 truncate">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Inline Error Message */}
      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-3.5">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-bold text-[#062B49] mb-1">Full Legal Name</label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full legal name"
              className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
            />
          </div>
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#062B49] mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#062B49] mb-1">Mobile Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
              />
            </div>
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#062B49] mb-1">Create Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 focus:outline-none p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#062B49] mb-1">Confirm Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl text-[#14243A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00BFA6] focus:ring-2 focus:ring-[#00BFA6]/20 transition-all font-normal"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 focus:outline-none p-1"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Consent Terms Checkbox */}
        <div className="pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded text-[#00BFA6] focus:ring-[#00BFA6] h-4 w-4 border-slate-300 cursor-pointer"
            />
            <span className="text-xs text-slate-500 leading-snug">
              I accept the AAROVYA Terms of Clinical Service and consent to encrypted health records storage under ABDM & HIPAA standards.
            </span>
          </label>
        </div>

        {/* Create Account Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#062B49] hover:bg-[#031B30] active:scale-[0.99] text-white font-bold text-sm sm:text-base rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#062B49] disabled:opacity-60 cursor-pointer"
          >
            <span>
              {isLoading
                ? 'Creating Account...'
                : `Create ${role === 'laboratory' ? 'Laboratory Staff' : role.charAt(0).toUpperCase() + role.slice(1)} Account`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Link to Login */}
      <div className="mt-5 text-center space-y-1.5">
        <div className="text-xs text-slate-500 font-medium">
          Already have an account?{' '}
          <Link to={`/auth/user/login/${role}`} className="font-bold text-[#009C95] hover:text-[#062B49] hover:underline">
            Sign In Instead
          </Link>
        </div>
        <div>
          <Link
            to="/auth/user/roles"
            className="text-[11px] text-slate-400 hover:text-[#062B49] font-semibold"
          >
            ← Change Role
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};
