import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  ShieldCheck,
  Lock,
  Server,
  Activity,
  User,
  Key,
  Check,
  Building2,
  HardDrive,
  Save,
  RotateCcw,
  Sliders,
  CheckCircle2,
} from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useNotifications();

  const [activeTab, setActiveTab] = useState<'security' | 'abdm' | 'governance' | 'profile'>('security');

  // Form states
  const [sessionTimeout, setSessionTimeout] = useState('15');
  const [require2FA, setRequire2FA] = useState(true);
  const [ipWhitelisting, setIpWhitelisting] = useState(true);
  const [allowedSubnets, setAllowedSubnets] = useState('192.168.1.0/24, 10.0.0.0/16');

  const [fhirValidation, setFhirValidation] = useState(true);
  const [autoSyncABDM, setAutoSyncABDM] = useState(true);
  const [retentionYears, setRetentionYears] = useState('7');
  const [autoVerifyNMC, setAutoVerifyNMC] = useState(true);

  const [adminName, setAdminName] = useState(user?.name || 'Dr. Rajesh Varma');
  const [adminEmail, setAdminEmail] = useState(user?.email || 'admin@aarovya.gov.in');
  const [clearanceLevel, setClearanceLevel] = useState('Level 5 · Super Admin');

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Platform security governance policies successfully saved', 'success');
  };

  const handleSaveABDM = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('ABDM Interoperability gateway configuration updated', 'success');
  };

  const handleSaveGovernance = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Institutional onboarding policies updated', 'success');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Administrator clearance profile updated', 'success');
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="System Governance & Platform Configuration"
        subtitle="Manage National Health Grid parameters, security clearance, ABDM sync protocols, and access controls"
        badge={
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
            Clearance Level 5 Active
          </span>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Navigation Tabs */}
        <div className="md:col-span-4 bg-white rounded-3xl border border-borderLight p-3 shadow-card space-y-1.5 h-fit">
          {[
            { id: 'security', label: 'Security & Access Control', icon: <Lock className="w-4 h-4" /> },
            { id: 'abdm', label: 'ABDM & Interoperability', icon: <Server className="w-4 h-4" /> },
            { id: 'governance', label: 'Institutional Onboarding Rules', icon: <Building2 className="w-4 h-4" /> },
            { id: 'profile', label: 'Administrator Identity', icon: <User className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-xs font-bold'
                  : 'text-navy hover:bg-slate-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Right Tab Content */}
        <div className="md:col-span-8">
          {/* Tab 1: Security & Access Control */}
          {activeTab === 'security' && (
            <form onSubmit={handleSaveSecurity} className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-6">
              <div className="border-b border-borderLight pb-4">
                <h3 className="font-extrabold text-navy text-base sm:text-lg">Security & Access Control</h3>
                <p className="text-xs text-textSecondary mt-0.5">National health infrastructure encryption and authentication policies</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-navy">Mandatory Two-Factor Authentication (2FA)</h4>
                    <p className="text-xs text-textSecondary mt-0.5">Enforce hardware key or TOTP token for all system administrators</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={require2FA}
                    onChange={(e) => setRequire2FA(e.target.checked)}
                    className="w-5 h-5 accent-primary rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-navy">Administrative Subnet IP Whitelisting</h4>
                    <p className="text-xs text-textSecondary mt-0.5">Restrict admin console logins strictly to authorized hospital VPN gateways</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={ipWhitelisting}
                    onChange={(e) => setIpWhitelisting(e.target.checked)}
                    className="w-5 h-5 accent-primary rounded cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navy">Session Inactivity Timeout (Minutes)</label>
                  <select
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-borderLight text-xs sm:text-sm text-navy bg-slate-50 font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="15">15 Minutes (Strict Gov Standard)</option>
                    <option value="30">30 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navy">Authorized Subnet CIDR Range</label>
                  <input
                    type="text"
                    value={allowedSubnets}
                    onChange={(e) => setAllowedSubnets(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-borderLight text-xs sm:text-sm text-navy bg-slate-50 font-mono focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button variant="primary" size="md" leftIcon={<Save className="w-4 h-4" />} type="submit">
                  Save Security Policies
                </Button>
              </div>
            </form>
          )}

          {/* Tab 2: ABDM & Interoperability */}
          {activeTab === 'abdm' && (
            <form onSubmit={handleSaveABDM} className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-6">
              <div className="border-b border-borderLight pb-4">
                <h3 className="font-extrabold text-navy text-base sm:text-lg">ABDM & Interoperability Gateway</h3>
                <p className="text-xs text-textSecondary mt-0.5">Ayushman Bharat Digital Mission milestone synchronization parameters</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-blue-900">ABDM Milestones 1, 2, and 3 Certified</span>
                  </div>
                  <p className="text-[11px] text-blue-800">
                    FHIR v4 records are verified cryptographically with National Health Authority (NHA) root authorities.
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-navy">Strict FHIR v4 Schema Conformance</h4>
                    <p className="text-xs text-textSecondary mt-0.5">Block ingestion of diagnostic reports failing HL7/FHIR structure validation</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={fhirValidation}
                    onChange={(e) => setFhirValidation(e.target.checked)}
                    className="w-5 h-5 accent-primary rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-navy">Real-Time Consent Artifact Push</h4>
                    <p className="text-xs text-textSecondary mt-0.5">Instantly broadcast consent revocations across all regional federated nodes</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoSyncABDM}
                    onChange={(e) => setAutoSyncABDM(e.target.checked)}
                    className="w-5 h-5 accent-primary rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button variant="primary" size="md" leftIcon={<Save className="w-4 h-4" />} type="submit">
                  Save ABDM Gateway Rules
                </Button>
              </div>
            </form>
          )}

          {/* Tab 3: Institutional Onboarding Rules */}
          {activeTab === 'governance' && (
            <form onSubmit={handleSaveGovernance} className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-6">
              <div className="border-b border-borderLight pb-4">
                <h3 className="font-extrabold text-navy text-base sm:text-lg">Institutional Onboarding Rules</h3>
                <p className="text-xs text-textSecondary mt-0.5">Verification requirements for licensed clinicians, hospitals, and NABL labs</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div>
                    <h4 className="text-sm font-bold text-navy">Automated National Medical Commission (NMC) Registry Lookup</h4>
                    <p className="text-xs text-textSecondary mt-0.5">Query NMC API to confirm practitioner state medical council standing</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoVerifyNMC}
                    onChange={(e) => setAutoVerifyNMC(e.target.checked)}
                    className="w-5 h-5 accent-primary rounded cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navy">Statutory Health Data Retention Window</label>
                  <select
                    value={retentionYears}
                    onChange={(e) => setRetentionYears(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-borderLight text-xs sm:text-sm text-navy bg-slate-50 font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="7">7 Years (National Statutory Standard)</option>
                    <option value="10">10 Years</option>
                    <option value="permanent">Permanent Archival Vault</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button variant="primary" size="md" leftIcon={<Save className="w-4 h-4" />} type="submit">
                  Save Onboarding Policies
                </Button>
              </div>
            </form>
          )}

          {/* Tab 4: Administrator Identity */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-6">
              <div className="border-b border-borderLight pb-4">
                <h3 className="font-extrabold text-navy text-base sm:text-lg">Administrator Identity</h3>
                <p className="text-xs text-textSecondary mt-0.5">Super administrator credentials and security clearance profile</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-navy">Full Administrator Name</label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-borderLight text-xs sm:text-sm text-navy bg-slate-50 font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-navy">Government Email Address</label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-borderLight text-xs sm:text-sm text-navy bg-slate-50 font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-textSecondary">Security Clearance Status</span>
                    <p className="text-sm font-bold text-navy mt-0.5">{clearanceLevel}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200">
                    Highest Authority
                  </span>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button variant="primary" size="md" leftIcon={<Save className="w-4 h-4" />} type="submit">
                  Update Administrator Profile
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
