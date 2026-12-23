import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  ShieldCheck,
  Lock,
  Server,
  User,
  Building2,
  Save,
  Clock,
  CheckCircle2,
  Archive,
} from 'lucide-react';

type AdminSettingsTab = 'security' | 'interoperability' | 'governance' | 'profile';

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export const AdminSettings: React.FC<{ initialTab?: AdminSettingsTab }> = ({
  initialTab = 'security',
}) => {
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const location = useLocation();
  const isProfileRoute = location.pathname === '/admin/profile';

  const [activeTab, setActiveTab] = useState<AdminSettingsTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [sessionTimeout, setSessionTimeout] = useState('15');
  const [require2FA, setRequire2FA] = useState(true);
  const [ipWhitelisting, setIpWhitelisting] = useState(false);
  const [allowedSubnets, setAllowedSubnets] = useState('10.0.0.0/16');

  const [fhirValidation, setFhirValidation] = useState(true);
  const [autoSyncConsent, setAutoSyncConsent] = useState(true);
  const [retentionYears, setRetentionYears] = useState('7');
  const [requireLicenseProof, setRequireLicenseProof] = useState(true);

  const [adminName, setAdminName] = useState(user?.name || 'System Administrator');
  const [adminEmail, setAdminEmail] = useState(user?.email || 'admin@aarovya.health');

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Platform security policies updated.', 'success');
  };

  const handleSaveInterop = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Data exchange preferences saved.', 'success');
  };

  const handleSaveGovernance = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Provider onboarding rules updated.', 'success');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Administrator profile updated.', 'success');
  };

  return (
    <div className="admin-settings-page space-y-6 w-full">
      {/* 1. Executive Governance Header Card */}
      <section className="admin-page-heading bg-surface rounded-2xl border-[1.5px] border-border border-l-4 border-l-primary px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-50 text-primary text-xs font-semibold border border-primary/20">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Administrator Console
            </span>
            <h1 className="type-main-title text-textPrimary">
              {isProfileRoute
                ? 'Administrator Profile & Credentials'
                : 'System Settings & Governance Rules'}
            </h1>
            <p className="text-sm text-textSecondary max-w-2xl">
              Configure session timeout policies, credential verification workflows, data retention windows, and your administrator account profile.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Policy Overview KPI Row */}
      <div className="aarovya-grid-kpi-4">
        <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6] shadow-card">
          <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-violet-100">Session Timeout</p>
              <p className="text-2xl font-extrabold mt-1 tabular-nums">{sessionTimeout} Min</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Clock className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
          </div>
          <p className="text-[11.5px] text-violet-100 mt-2">Idle auto-logout window</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#4F46E5] shadow-card">
          <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-100">Two-Factor Policy</p>
              <p className="text-2xl font-extrabold mt-1">
                {require2FA ? 'Required' : 'Optional'}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
          </div>
          <p className="text-[11.5px] text-blue-100 mt-2">Admin account verification</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#EA580C] via-[#F97316] to-[#F59E0B] shadow-card">
          <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-amber-50">Retention Window</p>
              <p className="text-2xl font-extrabold mt-1">
                {retentionYears === 'permanent' ? 'Archival' : `${retentionYears} Years`}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Archive className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
          </div>
          <p className="text-[11.5px] text-amber-50 mt-2">Configured record lifecycle</p>
        </div>

        <div className="rounded-2xl p-4 bg-surface border-[1.5px] border-border shadow-xs flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-textSecondary">Verification Policy</p>
            <p className="text-lg font-bold text-emerald-700 mt-1">
              {requireLicenseProof ? 'Strict Review' : 'Standard'}
            </p>
            <p className="text-[11.5px] text-textMuted mt-0.5 truncate">
              Clinician &amp; lab credentials
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* 3. Navigation Rail + Form Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-4 flex flex-col gap-4 h-full">
          {/* Royal Violet Identity Spotlight Card */}
          <div className="relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#7C3AED] shadow-card space-y-3">
            <div className="pointer-events-none absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-white/10" />
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/20 border-2 border-white/35 flex items-center justify-center text-base font-extrabold">
                {getInitials(adminName)}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white truncate">{adminName}</h2>
                <p className="text-xs text-violet-100 truncate">{adminEmail}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-white/20 flex items-center justify-between text-xs text-violet-100 relative z-10">
              <span>Role</span>
              <span className="font-semibold text-white">Platform Administrator</span>
            </div>
          </div>

          {/* Left Section Menu */}
          <div className="admin-settings-nav-card aarovya-card p-4 space-y-2 flex-1">
            {[
              { id: 'security', label: 'Security & Access Control', icon: <Lock className="w-4 h-4" /> },
              {
                id: 'interoperability',
                label: 'Data Exchange & Consent',
                icon: <Server className="w-4 h-4" />,
              },
              {
                id: 'governance',
                label: 'Provider Onboarding Rules',
                icon: <Building2 className="w-4 h-4" />,
              },
              { id: 'profile', label: 'Administrator Identity', icon: <User className="w-4 h-4" /> },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as AdminSettingsTab)}
                  className={`admin-settings-nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                    isActive
                      ? 'admin-settings-nav-btn-active bg-primary text-white border-primary font-bold'
                      : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-primary'}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-8 flex flex-col h-full">
          {activeTab === 'security' && (
            <form onSubmit={handleSaveSecurity} className="admin-settings-card aarovya-card p-6 sm:p-8 space-y-6 flex-1 flex flex-col">
              <div className="admin-settings-divider border-b border-borderLight pb-3.5">
                <h3 className="type-section-heading">Security &amp; Access Control</h3>
                <p className="type-card-desc mt-0.5">
                  Configure administrator authentication safeguards and idle timeout rules
                </p>
              </div>

              <div className="space-y-4">
                <div className="admin-settings-section flex items-center justify-between gap-4 p-4 sm:p-5 rounded-xl">
                  <div>
                    <h4 className="text-sm font-bold text-textPrimary">
                      Require Two-Factor Authentication (2FA)
                    </h4>
                    <p className="text-xs text-textSecondary mt-0.5">
                      Require secondary verification during administrator sign-in
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={require2FA}
                    onChange={(e) => setRequire2FA(e.target.checked)}
                    aria-label="Require Two-Factor Authentication"
                    className="admin-settings-checkbox w-5 h-5 rounded cursor-pointer flex-shrink-0"
                  />
                </div>

                <div className="admin-settings-section flex items-center justify-between gap-4 p-4 sm:p-5 rounded-xl">
                  <div>
                    <h4 className="text-sm font-bold text-textPrimary">
                      Network Subnet Allowlist
                    </h4>
                    <p className="text-xs text-textSecondary mt-0.5">
                      Restrict console sign-ins to configured administrative CIDR ranges
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={ipWhitelisting}
                    onChange={(e) => setIpWhitelisting(e.target.checked)}
                    aria-label="Network Subnet Allowlist"
                    className="admin-settings-checkbox w-5 h-5 rounded cursor-pointer flex-shrink-0"
                  />
                </div>

                <div className="admin-settings-section p-4 sm:p-5 rounded-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="admin-timeout" className="type-form-label block">
                        Session Inactivity Timeout
                      </label>
                      <select
                        id="admin-timeout"
                        value={sessionTimeout}
                        onChange={(e) => setSessionTimeout(e.target.value)}
                        className="aarovya-input pl-3.5 pr-3.5 font-semibold"
                      >
                        <option value="15">15 Minutes</option>
                        <option value="30">30 Minutes</option>
                        <option value="60">60 Minutes</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="admin-cidr" className="type-form-label block">
                        Allowed Subnet CIDR Range
                      </label>
                      <input
                        id="admin-cidr"
                        type="text"
                        value={allowedSubnets}
                        onChange={(e) => setAllowedSubnets(e.target.value)}
                        className="aarovya-input pl-3.5 pr-3.5 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="admin-settings-actions mt-auto pt-4 border-t border-borderLight flex justify-end">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Save className="w-4 h-4" />}
                  type="submit"
                >
                  Save Security Policies
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'interoperability' && (
            <form onSubmit={handleSaveInterop} className="admin-settings-card aarovya-card p-6 sm:p-8 space-y-6 flex-1 flex flex-col">
              <div className="admin-settings-divider border-b border-borderLight pb-3.5">
                <h3 className="type-section-heading">Data Exchange &amp; Consent Controls</h3>
                <p className="type-card-desc mt-0.5">
                  Configure validation and consent synchronization rules for clinical documents
                </p>
              </div>

              <div className="space-y-4">
                <div className="admin-settings-section flex items-center justify-between gap-4 p-4 sm:p-5 rounded-xl">
                  <div>
                    <h4 className="text-sm font-bold text-textPrimary">
                      Validate Structured Clinical Schema
                    </h4>
                    <p className="text-xs text-textSecondary mt-0.5">
                      Verify document metadata and schema structure before saving to health locker
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={fhirValidation}
                    onChange={(e) => setFhirValidation(e.target.checked)}
                    aria-label="Validate Structured Clinical Schema"
                    className="admin-settings-checkbox w-5 h-5 rounded cursor-pointer flex-shrink-0"
                  />
                </div>

                <div className="admin-settings-section flex items-center justify-between gap-4 p-4 sm:p-5 rounded-xl">
                  <div>
                    <h4 className="text-sm font-bold text-textPrimary">
                      Immediate Consent Revocation Sync
                    </h4>
                    <p className="text-xs text-textSecondary mt-0.5">
                      Apply patient-initiated access revocations across active clinical sessions immediately
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoSyncConsent}
                    onChange={(e) => setAutoSyncConsent(e.target.checked)}
                    aria-label="Immediate Consent Revocation Sync"
                    className="admin-settings-checkbox w-5 h-5 rounded cursor-pointer flex-shrink-0"
                  />
                </div>
              </div>

              <div className="admin-settings-actions mt-auto pt-4 border-t border-borderLight flex justify-end">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Save className="w-4 h-4" />}
                  type="submit"
                >
                  Save Exchange Preferences
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'governance' && (
            <form onSubmit={handleSaveGovernance} className="admin-settings-card aarovya-card p-6 sm:p-8 space-y-6 flex-1 flex flex-col">
              <div className="admin-settings-divider border-b border-borderLight pb-3.5">
                <h3 className="type-section-heading">Provider Onboarding Rules</h3>
                <p className="type-card-desc mt-0.5">
                  Configure registration verification requirements for doctors and diagnostic laboratories
                </p>
              </div>

              <div className="space-y-4">
                <div className="admin-settings-section flex items-center justify-between gap-4 p-4 sm:p-5 rounded-xl">
                  <div>
                    <h4 className="text-sm font-bold text-textPrimary">
                      Require Registration License Proof
                    </h4>
                    <p className="text-xs text-textSecondary mt-0.5">
                      Require uploaded council registration or laboratory accreditation before approval
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={requireLicenseProof}
                    onChange={(e) => setRequireLicenseProof(e.target.checked)}
                    aria-label="Require Registration License Proof"
                    className="admin-settings-checkbox w-5 h-5 rounded cursor-pointer flex-shrink-0"
                  />
                </div>

                <div className="admin-settings-section p-4 sm:p-5 rounded-xl">
                  <div className="space-y-1.5">
                    <label htmlFor="retention-window" className="type-form-label block">
                      Health Record Retention Window
                    </label>
                    <select
                      id="retention-window"
                      value={retentionYears}
                      onChange={(e) => setRetentionYears(e.target.value)}
                      className="aarovya-input pl-3.5 pr-3.5 font-semibold"
                    >
                      <option value="7">7 Years</option>
                      <option value="10">10 Years</option>
                      <option value="permanent">Permanent Archival Vault</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="admin-settings-actions mt-auto pt-4 border-t border-borderLight flex justify-end">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Save className="w-4 h-4" />}
                  type="submit"
                >
                  Save Onboarding Rules
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="admin-settings-card aarovya-card p-6 sm:p-8 space-y-6 flex-1 flex flex-col">
              <div className="admin-settings-divider border-b border-borderLight pb-3.5">
                <h3 className="type-section-heading">Administrator Identity</h3>
                <p className="type-card-desc mt-0.5">
                  Manage your administrator display name and registered contact email
                </p>
              </div>

              <div className="space-y-4">
                <div className="admin-settings-section p-4 sm:p-5 rounded-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="admin-name" className="type-form-label block">
                        Administrator Name
                      </label>
                      <input
                        id="admin-name"
                        type="text"
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        className="aarovya-input pl-3.5 pr-3.5 font-medium"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="admin-email-profile" className="type-form-label block">
                        Administrator Email
                      </label>
                      <input
                        id="admin-email-profile"
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="aarovya-input pl-3.5 pr-3.5 font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="admin-settings-section p-4 sm:p-5 rounded-xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-textSecondary">Assigned Portal Role</span>
                    <p className="text-sm font-bold text-textPrimary mt-0.5">Administrator</p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-50 text-primary border border-primary/20">
                    Governance Access Only
                  </span>
                </div>
              </div>

              <div className="admin-settings-actions mt-auto pt-4 border-t border-borderLight flex justify-end">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Save className="w-4 h-4" />}
                  type="submit"
                >
                  Update Profile
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
