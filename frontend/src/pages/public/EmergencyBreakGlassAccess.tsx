import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { BrandLogo } from '../../components/common/BrandLogo';
import { LanguageSelector } from '../../components/common/LanguageSelector';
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
    <div className="min-h-screen bg-background text-textPrimary flex flex-col justify-between p-4 sm:p-8">
      {/* Top Banner */}
      <div className="max-w-4xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 pb-5 border-b-2 border-borderLight">
        <BrandLogo size="lg" linkTo="/" />
        <div className="flex items-center gap-3">
          <LanguageSelector compact={true} />
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-300">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
            <span className="text-xs font-bold tracking-wide text-rose-700 uppercase">
              Emergency Responder Portal
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto my-6">
        {/* ========================================================
            VIEW 1: EMERGENCY RESPONDER VERIFICATION GATE
        ======================================================== */}
        {viewState === 'break_glass_prompt' && (
          <div className="bg-surface border-2 border-borderLight border-t-4 border-t-emergency rounded-2xl p-6 sm:p-8 shadow-elevated space-y-6">
            <div className="flex items-start gap-4 border-b border-borderLight pb-5">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-emergency flex items-center justify-center flex-shrink-0 border border-rose-200">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-textPrimary tracking-tight">
                  Emergency Access Verification
                </h1>
                <p className="text-sm text-textSecondary mt-1">
                  Scanning the QR code requires responder verification before viewing emergency patient information. All access is recorded in the patient&apos;s audit log.
                </p>
              </div>
            </div>

            {errorMessage && (
              <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-sm flex items-center gap-3 font-medium">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-emergency" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleExecuteBreakGlass} className="space-y-5 text-sm">
              <div className="p-3.5 bg-background rounded-xl border-2 border-borderLight font-mono text-xs text-textSecondary flex flex-wrap items-center justify-between gap-2">
                <span>
                  Scanned Token: <strong className="text-emergency">{urlToken}</strong>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-sans font-bold">
                  Protected Session
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="type-form-label block mb-1.5">Clinician / Paramedic Name</label>
                  <input
                    type="text"
                    required
                    value={clinicianName}
                    onChange={(e) => setClinicianName(e.target.value)}
                    placeholder="Enter responder full name"
                    className="aarovya-input px-3.5 font-semibold"
                  />
                </div>

                <div>
                  <label className="type-form-label block mb-1.5">Emergency Role</label>
                  <select
                    value={clinicianRole}
                    onChange={(e) => setClinicianRole(e.target.value as any)}
                    className="aarovya-input px-3.5 font-semibold"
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
                  <label className="type-form-label block mb-1.5">Medical Registration / Paramedic ID</label>
                  <input
                    type="text"
                    required
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="Enter registration ID"
                    className="aarovya-input px-3.5 font-mono"
                  />
                </div>

                <div>
                  <label className="type-form-label block mb-1.5">Hospital / Ambulance Unit</label>
                  <input
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Enter hospital or unit name"
                    className="aarovya-input px-3.5 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="type-form-label block mb-1.5">
                  Reason for Emergency Access
                </label>
                <textarea
                  rows={3}
                  required
                  value={explicitJustification}
                  onChange={(e) => setExplicitJustification(e.target.value)}
                  placeholder="Describe the patient's emergency condition..."
                  className="aarovya-input px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="type-form-label mb-1.5 block">
                  <span>Responder Verification Code</span>
                </label>
                <input
                  type="password"
                  required
                  value={mfaOtp}
                  onChange={(e) => setMfaOtp(e.target.value)}
                  placeholder="Enter 6-digit verification code"
                  className="aarovya-input px-3.5 font-mono tracking-widest"
                />
              </div>

              {/* Legal Emergency Attestation */}
              <div className="p-4 bg-rose-50/70 border-2 border-rose-200 rounded-xl space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={legalAttestation}
                    onChange={(e) => setLegalAttestation(e.target.checked)}
                    className="mt-1 rounded text-emergency h-4 w-4 cursor-pointer"
                  />
                  <span className="text-xs text-textPrimary leading-relaxed font-medium">
                    I confirm that emergency access is strictly required to treat this patient and protect life. Improper or unauthorized access is recorded and subject to review.
                  </span>
                </label>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/')}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="danger"
                  size="lg"
                  className="font-bold"
                  leftIcon={<KeyRound className="w-4 h-4" />}
                >
                  Verify &amp; View Emergency Profile
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================
            VIEW 2: ACCESS GRANTED — EMERGENCY DATASET
        ======================================================== */}
        {viewState === 'granted' && session && disclosedProfile && (
          <div className="space-y-6">
            <div className="p-5 bg-emergency text-white rounded-2xl shadow-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Emergency Session Active</h3>
                  <p className="text-xs text-rose-100">
                    Responder: <strong>{session.clinicianName}</strong> ({session.registrationNumber}) · Read-Only
                  </p>
                </div>
              </div>

              <div className="text-right bg-white/15 px-4 py-2 rounded-xl border border-white/25 self-start sm:self-auto">
                <span className="text-[11px] uppercase font-bold text-rose-100 block">Session Auto-Expiry</span>
                <span className="font-mono text-xl font-extrabold">
                  {minutesLeft}:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
                </span>
              </div>
            </div>

            <div className="bg-surface border-2 border-borderLight rounded-2xl p-6 sm:p-8 space-y-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-borderLight">
                <div>
                  <h4 className="text-xs font-bold text-textSecondary uppercase tracking-wider">
                    Emergency Patient Profile
                  </h4>
                  <h2 className="text-xl font-bold text-textPrimary mt-0.5">{session.patientNameMasked}</h2>
                </div>
                <span className="text-xs font-mono text-textSecondary bg-background px-3 py-1.5 rounded-lg border border-borderLight">
                  Audit ID: {session.sessionId}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 bg-rose-50/70 rounded-xl border-2 border-rose-200 border-t-4 border-t-rose-600 text-center space-y-1">
                  <span className="text-xs font-bold text-rose-800 uppercase tracking-wider block">
                    Blood Group
                  </span>
                  <span className="text-2xl font-extrabold text-emergency block">{disclosedProfile.bloodGroup}</span>
                  <span className="text-xs text-rose-700">Donor Compatible</span>
                </div>

                <div className="p-4 bg-amber-50/70 rounded-xl border-2 border-amber-200 border-t-4 border-t-amber-500 text-center space-y-1">
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
                    Allergies
                  </span>
                  <span className="text-sm font-bold text-amber-950 block">
                    {Array.isArray(disclosedProfile.allergies) ? disclosedProfile.allergies.join(', ') : disclosedProfile.allergies}
                  </span>
                  <span className="text-xs text-amber-700">Allergy Alert</span>
                </div>

                <div className="p-4 bg-sky-50/70 rounded-xl border-2 border-sky-200 border-t-4 border-t-sky-600 text-center space-y-1">
                  <span className="text-xs font-bold text-sky-800 uppercase tracking-wider block">
                    Conditions
                  </span>
                  <span className="text-sm font-bold text-sky-950 block">
                    {Array.isArray(disclosedProfile.conditions) ? disclosedProfile.conditions.join(', ') : disclosedProfile.conditions}
                  </span>
                  <span className="text-xs text-sky-700">Ongoing Care</span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <span className="font-bold text-textPrimary text-xs uppercase tracking-wider block">
                  Active Medications
                </span>
                <div className="p-3.5 bg-background rounded-xl border border-borderLight flex flex-wrap gap-2">
                  {disclosedProfile.medications.map((m: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-sky-50 text-sky-900 rounded-lg border border-sky-200 font-semibold text-xs">
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <span className="font-bold text-textPrimary text-xs uppercase tracking-wider block">
                  Emergency Contacts
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {disclosedProfile.emergencyContacts.map((c: any, i: number) => (
                    <div key={i} className="p-3.5 bg-background rounded-xl border-2 border-borderLight border-l-4 border-l-emerald-600 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-bold text-textPrimary block">{c.name} ({c.relationship})</span>
                        <span className="text-textSecondary font-mono text-xs">{c.phone}</span>
                      </div>
                      <a
                        href={`tel:${c.phone}`}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200 text-sm text-textPrimary space-y-1">
                <strong>Emergency Notes: </strong>
                <span>{disclosedProfile.emergencyNotes}</span>
              </div>

              <div className="pt-4 border-t border-borderLight flex flex-wrap items-center justify-between gap-3 text-xs text-textSecondary">
                <span>Access Scope: {session.grantedScope.join(' • ')}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setViewState('break_glass_prompt')}
                >
                  End Emergency Session
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            VIEW 3: ACCESS DENIED
        ======================================================== */}
        {viewState === 'denied' && (
          <div className="bg-surface border-2 border-rose-300 rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto shadow-card">
            <XCircle className="w-14 h-14 text-emergency mx-auto" />
            <h2 className="text-xl font-bold text-textPrimary">Emergency Access Denied</h2>
            <p className="text-sm text-textSecondary leading-relaxed">
              {errorMessage || 'The emergency token has been rotated, revoked, or failed verification.'}
            </p>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewState('break_glass_prompt')}
              >
                Retry Verification
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="max-w-4xl w-full mx-auto text-center text-xs text-textSecondary pt-5 border-t border-borderLight">
        AAROVYA Emergency Access Portal — Authorized Healthcare Use Only
      </div>
    </div>
  );
};
