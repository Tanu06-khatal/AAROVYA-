import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { BrandLogo } from '../../components/common/BrandLogo';
import {
  ShieldAlert,
  AlertTriangle,
  Lock,
  CheckCircle2,
  Phone,
  Clock,
  UserCheck,
  FileText,
  AlertCircle,
  XCircle,
  Eye,
  KeyRound,
  ExternalLink,
} from 'lucide-react';
import { EmergencyService } from '../../services/api';
import { EmergencyBreakGlassSession, EmergencyTokenRecord } from '../../types';
import { mockActiveEmergencyToken } from '../../data/mockData';

export const EmergencyBreakGlassAccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlToken = searchParams.get('token') || mockActiveEmergencyToken.tokenId;

  // Verification step: 'break_glass_prompt' | 'granted' | 'denied'
  const [viewState, setViewState] = useState<'break_glass_prompt' | 'granted' | 'denied'>('break_glass_prompt');

  // Form inputs
  const [clinicianName, setClinicianName] = useState('Dr. Anand K. Rao, MD');
  const [clinicianRole, setClinicianRole] = useState<'ER Physician' | 'Paramedic' | 'Trauma Surgeon' | 'Intensivist'>('ER Physician');
  const [registrationNumber, setRegistrationNumber] = useState('MMC-ER-55012');
  const [organizationName, setOrganizationName] = useState('Pune Metro Trauma & Emergency Hospital');
  const [explicitJustification, setExplicitJustification] = useState(
    'Unconscious trauma patient involved in road traffic accident. Immediate pre-transfusion allergy and chronic medication verification.'
  );
  const [mfaOtp, setMfaOtp] = useState('749210');
  const [legalAttestation, setLegalAttestation] = useState(false);

  // Results
  const [session, setSession] = useState<EmergencyBreakGlassSession | null>(null);
  const [disclosedProfile, setDisclosedProfile] = useState<any | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState(900); // 15 mins

  // Countdown timer for emergency session
  useEffect(() => {
    if (viewState === 'granted' && timeRemainingSeconds > 0) {
      const timer = setInterval(() => {
        setTimeRemainingSeconds((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [viewState, timeRemainingSeconds]);

  const handleExecuteBreakGlass = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!legalAttestation) {
      setErrorMessage('You must acknowledge the legal break-glass attestation to proceed.');
      return;
    }

    try {
      const res = await EmergencyService.validateBreakGlassAccess({
        token: urlToken,
        clinicianName,
        clinicianRole,
        registrationNumber,
        organizationName,
        explicitJustification,
        mfaOtp,
        legalAttestation,
      });

      if (res.success && res.session) {
        setSession(res.session);
        setDisclosedProfile(res.disclosedProfile);
        setViewState('granted');
      } else {
        setErrorMessage(res.error || 'Emergency break-glass authorization failed');
        setViewState('denied');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'System error validating emergency token');
      setViewState('denied');
    }
  };

  const minutesLeft = Math.floor(timeRemainingSeconds / 60);
  const secondsLeft = timeRemainingSeconds % 60;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Banner */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between pb-6 border-b border-slate-800">
        <BrandLogo size="md" linkTo="/" />
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-xs font-mono font-bold tracking-wider text-rose-400 uppercase">
            ABDM Emergency Break-Glass Gateway
          </span>
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto my-8">
        {/* ========================================================
            VIEW 1: BREAK-GLASS VERIFICATION GATE
        ======================================================== */}
        {viewState === 'break_glass_prompt' && (
          <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6">
            <div className="flex items-center gap-4 border-b border-slate-700/80 pb-5">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center flex-shrink-0 border border-rose-500/30">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Emergency Trauma Break-Glass Authorization
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Possession of the QR code is NOT authorization. All access is cryptographically audited and logged in the citizen's permanent record.
                </p>
              </div>
            </div>

            {errorMessage && (
              <div className="p-4 bg-rose-950/50 border border-rose-800 rounded-2xl text-rose-300 text-xs flex items-center gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleExecuteBreakGlass} className="space-y-5 text-xs">
              <div className="p-3.5 bg-slate-900/60 rounded-2xl border border-slate-700 font-mono text-[11px] text-slate-300 flex items-center justify-between">
                <span>Opaque Scanned Token: <strong className="text-rose-400">{urlToken}</strong></span>
                <span className="text-emerald-400">Cryptographically Encrypted</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Clinician / Paramedic Full Name</label>
                  <input
                    type="text"
                    required
                    value={clinicianName}
                    onChange={(e) => setClinicianName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-semibold focus:border-rose-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Clinical Emergency Role</label>
                  <select
                    value={clinicianRole}
                    onChange={(e) => setClinicianRole(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-semibold focus:border-rose-500 transition-colors"
                  >
                    <option value="ER Physician">ER Physician</option>
                    <option value="Paramedic">Emergency Paramedic (EMS)</option>
                    <option value="Trauma Surgeon">Trauma Surgeon</option>
                    <option value="Intensivist">ICU Intensivist</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Medical Registration / Paramedic ID</label>
                  <input
                    type="text"
                    required
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono focus:border-rose-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Emergency Hospital / Facility / Unit</label>
                  <input
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-semibold focus:border-rose-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">
                  Explicit Clinical Justification (Mandatory Clinical Reason)
                </label>
                <textarea
                  rows={3}
                  required
                  value={explicitJustification}
                  onChange={(e) => setExplicitJustification(e.target.value)}
                  placeholder="Detail patient trauma status, emergency diagnosis, or immediate danger to life..."
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-medium focus:border-rose-500 transition-colors"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1 flex items-center justify-between">
                  <span>Step-Up Break-Glass MFA Passcode</span>
                  <span className="text-[10px] text-slate-400">Demo Code: <strong>749210</strong></span>
                </label>
                <input
                  type="password"
                  required
                  value={mfaOtp}
                  onChange={(e) => setMfaOtp(e.target.value)}
                  placeholder="Enter 6-digit MFA OTP..."
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono tracking-widest text-sm focus:border-rose-500 transition-colors"
                />
              </div>

              {/* Legal Break-Glass Attestation */}
              <div className="p-4 bg-rose-950/30 border border-rose-900/60 rounded-2xl space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={legalAttestation}
                    onChange={(e) => setLegalAttestation(e.target.checked)}
                    className="mt-1 rounded text-rose-500"
                  />
                  <span className="text-[11px] text-slate-300 leading-relaxed font-medium">
                    I solemnly attest under the National ABDM Data Governance Framework that this emergency access is strictly required to preserve human life or mitigate imminent acute bodily trauma. I understand that improper or unauthorized access is a statutory criminal offense subject to legal prosecution.
                  </span>
                </label>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate('/')}
                  className="text-slate-400 hover:text-white"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold border-0 shadow-lg shadow-rose-900/40"
                  leftIcon={<KeyRound className="w-4 h-4" />}
                >
                  Authorize Break-Glass Emergency Access
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================
            VIEW 2: ACCESS GRANTED — MINIMUM-NECESSARY EMERGENCY DATASET
        ======================================================== */}
        {viewState === 'granted' && session && disclosedProfile && (
          <div className="space-y-6">
            {/* Countdown and Emergency Session Banner */}
            <div className="p-5 bg-rose-600 text-white rounded-3xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center font-bold">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg">Emergency Break-Glass Session Active</h3>
                  <p className="text-xs text-rose-100">
                    Clinician: <strong>{session.clinicianName}</strong> ({session.registrationNumber}) • Read-Only
                  </p>
                </div>
              </div>

              <div className="text-right bg-white/10 px-4 py-2 rounded-2xl border border-white/20 self-start sm:self-auto">
                <span className="text-[10px] uppercase font-bold text-rose-200 block">Session Auto-Expiry</span>
                <span className="font-mono text-xl font-extrabold">
                  {minutesLeft}:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
                </span>
              </div>
            </div>

            {/* Minimum-Necessary Disclosed Clinical Snapshot */}
            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Disclosed Emergency Profile
                  </h4>
                  <h2 className="text-xl font-black text-white mt-0.5">{session.patientNameMasked}</h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded-xl border border-slate-700">
                  Audit ID: {session.sessionId}
                </span>
              </div>

              {/* Vitals Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-700 text-center space-y-1">
                  <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block">
                    Blood Group
                  </span>
                  <span className="text-2xl font-black text-white block">{disclosedProfile.bloodGroup}</span>
                  <span className="text-[10px] text-slate-400">Universal Compatible</span>
                </div>

                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-700 text-center space-y-1">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                    Severe Allergies
                  </span>
                  <span className="text-xs font-bold text-amber-300 block">
                    {Array.isArray(disclosedProfile.allergies) ? disclosedProfile.allergies.join(', ') : disclosedProfile.allergies}
                  </span>
                  <span className="text-[10px] text-slate-400">Anaphylaxis Precaution</span>
                </div>

                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-700 text-center space-y-1">
                  <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">
                    Chronic Conditions
                  </span>
                  <span className="text-xs font-bold text-sky-300 block">
                    {Array.isArray(disclosedProfile.conditions) ? disclosedProfile.conditions.join(', ') : disclosedProfile.conditions}
                  </span>
                  <span className="text-[10px] text-slate-400">Respiratory Management</span>
                </div>
              </div>

              {/* Active Emergency Medications */}
              <div className="space-y-2 text-xs">
                <span className="font-bold text-slate-300 text-[11px] uppercase tracking-wider block">
                  Active Pharmaceuticals (Cardiac / Vasoactive)
                </span>
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-700 flex flex-wrap gap-2">
                  {disclosedProfile.medications.map((m: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-slate-800 text-white rounded-lg border border-slate-600 font-semibold">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              {/* Next of Kin Emergency Contacts */}
              <div className="space-y-3">
                <span className="font-bold text-slate-300 text-[11px] uppercase tracking-wider block">
                  Immediate Family Contacts (Next of Kin)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {disclosedProfile.emergencyContacts.map((c: any, i: number) => (
                    <div key={i} className="p-3.5 bg-slate-900 rounded-2xl border border-slate-700 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-white block">{c.name} ({c.relationship})</span>
                        <span className="text-slate-400 font-mono text-[11px]">{c.phone}</span>
                      </div>
                      <a
                        href={`tel:${c.phone}`}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* Paramedic Notes */}
              <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-700 text-xs text-slate-300 space-y-1">
                <strong className="text-white">Special Paramedic Instructions: </strong>
                <span>{disclosedProfile.emergencyNotes}</span>
              </div>

              <div className="pt-4 border-t border-slate-700 flex items-center justify-between text-xs text-slate-400">
                <span>Access Scope: {session.grantedScope.join(' • ')}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setViewState('break_glass_prompt')}
                  className="text-slate-300 border-slate-600 hover:bg-slate-700"
                >
                  End Emergency Session
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            VIEW 3: ACCESS DENIED (REVOKED / INVALID TOKEN)
        ======================================================== */}
        {viewState === 'denied' && (
          <div className="bg-slate-800 border border-rose-900 rounded-3xl p-8 text-center space-y-4 max-w-lg mx-auto">
            <XCircle className="w-16 h-16 text-rose-500 mx-auto" />
            <h2 className="text-xl font-black text-white">Emergency Access Denied</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {errorMessage || 'The emergency token has been rotated, revoked, or failed verification.'}
            </p>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewState('break_glass_prompt')}
                className="text-slate-300 border-slate-600"
              >
                Retry with Valid Credentials
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="max-w-4xl w-full mx-auto text-center text-xs text-slate-500 pt-6 border-t border-slate-800">
        AAROVYA Emergency Trauma Break-Glass Architecture • Compliant with ABDM & ISO 27799 Emergency Healthcare Standards
      </div>
    </div>
  );
};
