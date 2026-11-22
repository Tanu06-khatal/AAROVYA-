import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { RegularUserRole } from '../../types';
import { useNotifications } from '../../context/NotificationContext';
import { Eye, EyeOff, ArrowRight, AlertCircle, User, Stethoscope, Building2 } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<RegularUserRole>('patient');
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
      desc: 'Digital Health Locker &...',
    },
    {
      id: 'doctor',
      label: 'Doctor',
      icon: <Stethoscope className="w-4 h-4" />,
      desc: 'Physician Practice &...',
    },
    {
      id: 'laboratory',
      label: 'Laboratory Staff',
      icon: <Building2 className="w-4 h-4" />,
      desc: 'Diagnostic Testing &...',
    },
  ];

  return (
    <AuthLayout
      role={role}
      formMaxWidth="lg"
      title="Create Your AAROVYA Account"
      subtitle="Intelligent Digital Health Locker & Healthcare Management Platform"
      brandingTitle="Join India's National Health Grid Network"
      brandingSubtitle="Register your sovereign health locker account to seamlessly connect records with certified doctors and NABL-accredited diagnostic laboratories."
    >
      {/* Account Role Selector (Matching Image 2 Reference) */}
      <div className="mb-5">
        <label className="block text-xs font-bold text-[#1e40af] uppercase tracking-wider mb-2 text-center">
          SELECT YOUR ACCOUNT ROLE
        </label>
        <div className="grid grid-cols-3 gap-2">
          {roleOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setRole(opt.id);
                setErrorMsg('');
              }}
              className={`p-2.5 rounded-2xl text-left transition-all flex flex-col justify-between ${
                role === opt.id
                  ? 'border-2 border-blue-600 bg-white shadow-xs'
                  : 'border border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className={role === opt.id ? 'text-blue-600' : 'text-slate-500'}>
                  {opt.icon}
                </span>
                <span className="font-bold text-xs text-[#1a365d]">{opt.label}</span>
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

      <form onSubmit={handleRegister} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-bold text-[#1a365d] mb-1.5">Full Legal Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full legal name"
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
          />
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#1a365d] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1a365d] mb-1.5">Mobile Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your 10-digit mobile number"
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
            />
          </div>
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#1a365d] mb-1.5">Create Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a secure password"
                className="w-full pl-3.5 pr-9 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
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
            <label className="block text-xs font-bold text-[#1a365d] mb-1.5">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full pl-3.5 pr-9 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium"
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
        <div className="pt-1.5">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 h-4 w-4 border-slate-300 cursor-pointer"
            />
            <span className="text-xs text-slate-500 leading-snug">
              I accept the AAROVYA Terms of Clinical Service and consent to encrypted health records storage under ABDM & HIPAA standards.
            </span>
          </label>
        </div>

        {/* Create Account Button (Matching Image 2 Blue Button with Arrow) */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#2563eb] hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-60 cursor-pointer"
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
      <div className="mt-6 text-center text-xs text-slate-500 font-medium">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-blue-600 hover:underline">
          Sign In Instead
        </Link>
      </div>
    </AuthLayout>
  );
};
