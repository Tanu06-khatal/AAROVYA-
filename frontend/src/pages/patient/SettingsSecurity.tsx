import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Badge } from '../../components/common/Badge';
import { Tabs } from '../../components/common/Tabs';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useLanguage, AppLanguage } from '../../context/LanguageContext';
import { PatientRightsService } from '../../services/api';
import { validateEmail, validatePassword } from '../../utils/validation';
import {
  mockGrievanceComplaints,
  mockDataExportRequests,
} from '../../data/mockData';
import {
  GrievanceComplaint,
  DataExportRequest,
  AccountClosureRequest,
} from '../../types';
import {
  ShieldCheck,
  Lock,
  Smartphone,
  Bell,
  User,
  Key,
  LogOut,
  Download,
  AlertTriangle,
  FileText,
  FileArchive,
  Scale,
  Send,
  HelpCircle,
  Archive,
  CheckCircle2,
  Globe,
} from 'lucide-react';

export const SettingsSecurity: React.FC = () => {
  const { user, role, updateUserProfile } = useAuth();
  const { showToast } = useNotifications();
  const { language, setLanguage, t } = useLanguage();
  const activeRole = role || user?.role || 'patient';

  const [activeTab, setActiveTab] = useState<'security' | 'export' | 'grievance' | 'lifecycle'>('security');

  // Security Form States
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user?.mfaEnabled ?? true);
  const [mfaMethod, setMfaMethod] = useState<'sms' | 'authenticator' | 'biometric'>(
    user?.mfaMethod === 'none' ? 'sms' : (user?.mfaMethod || 'authenticator')
  );
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState(user?.recoveryEmail || '');

  // Complaints / Grievances State
  const [complaints, setComplaints] = useState<GrievanceComplaint[]>(mockGrievanceComplaints);
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [complaintCategory, setComplaintCategory] = useState<GrievanceComplaint['category']>('General');
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');

  // Data Export States
  const [exports, setExports] = useState<DataExportRequest[]>(mockDataExportRequests);
  const [exportFormat, setExportFormat] = useState<'JSON' | 'PDF_ARCHIVE' | 'ABDM_FHIR'>('ABDM_FHIR');
  const [isExporting, setIsExporting] = useState(false);

  // Account Closure States
  const [closureRequest, setClosureRequest] = useState<AccountClosureRequest | null>(null);
  const [closureReason, setClosureReason] = useState('');
  const [isClosureModalOpen, setIsClosureModalOpen] = useState(false);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword) {
      showToast('Please enter your current password.', 'error');
      return;
    }
    const newPassRes = validatePassword(newPassword, { isRegistration: true });
    if (!newPassRes.valid) {
      showToast(newPassRes.error || 'Please choose a stronger new password.', 'error');
      return;
    }
    setOldPassword('');
    setNewPassword('');
    showToast('Password updated successfully.', 'success');
  };

  const handleUpdateSecuritySettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryEmail.trim()) {
      const emailRes = validateEmail(recoveryEmail, false);
      if (!emailRes.valid) {
        showToast(emailRes.error || 'Enter a valid recovery email address.', 'error');
        return;
      }
    }
    updateUserProfile({
      mfaEnabled: twoFactorEnabled,
      mfaMethod,
      recoveryEmail: recoveryEmail.trim(),
    });
    showToast('Security settings updated successfully.', 'success');
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintSubject.trim() || !complaintDesc.trim()) return;

    const newC = await PatientRightsService.submitComplaint({
      category: complaintCategory,
      subject: complaintSubject.trim(),
      description: complaintDesc.trim(),
    });

    setComplaints([newC, ...complaints]);
    setIsComplaintModalOpen(false);
    setComplaintSubject('');
    setComplaintDesc('');
    showToast(`Grievance filed with tracking number ${newC.trackingNumber}.`, 'success');
  };

  const handleRequestExport = async () => {
    setIsExporting(true);
    const newExp = await PatientRightsService.requestDataExport(exportFormat);
    setExports([newExp, ...exports]);
    setIsExporting(false);
    showToast(`Data export archive generated in ${exportFormat} format. Ready for download.`, 'success');
  };

  const handleRequestClosure = async () => {
    if (!closureReason.trim()) return;
    const res = await PatientRightsService.requestAccountClosure(closureReason);
    setClosureRequest(res);
    setIsClosureModalOpen(false);
    setClosureReason('');
    showToast('Account closure request logged with a 30-day statutory grace period.', 'warning');
  };

  return (
    <div className="patient-settings-page space-y-6 w-full">
      <PageHeader
        title="Account Settings & Privacy"
        subtitle="Manage account password, security preferences, data exports, and grievances"
      />

      {/* Navigation Tabs */}
      <Tabs
        className="patient-settings-tabs"
        tabs={[
          { id: 'security', label: 'Security & Password', icon: <Lock className="w-4 h-4" /> },
          { id: 'export', label: 'Data Export', count: exports.length, icon: <Download className="w-4 h-4" /> },
          { id: 'grievance', label: 'Grievance & Appeals', count: complaints.length, icon: <Scale className="w-4 h-4" /> },
          { id: 'lifecycle', label: 'Retention & Account Rights', icon: <Archive className="w-4 h-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(t) => setActiveTab(t as any)}
      />

      {/* ========================================================
          TAB 1: SECURITY & TWO-FACTOR AUTHENTICATION
      ======================================================== */}
      {activeTab === 'security' && (
        <div className="patient-settings-card bg-surface rounded-2xl border-[1.5px] border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-6">
          {/* App Display Language Selection */}
          <div className="patient-settings-section p-5 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-indigo-600 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-textPrimary text-base">{t('displayLanguageTitle')}</h3>
                <p className="text-[13px] text-textSecondary">
                  {t('displayLanguageDesc')}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {(
                [
                  {
                    id: 'en' as AppLanguage,
                    label: 'English',
                    desc: 'Default platform language',
                    active: 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200',
                    idle: 'border-borderStrong/70 bg-inputSurface hover:bg-white hover:border-emerald-400 text-textPrimary',
                  },
                  {
                    id: 'hi' as AppLanguage,
                    label: 'हिन्दी (Hindi)',
                    desc: 'हिंदी में प्लेटफ़ॉर्म देखें',
                    active: 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200',
                    idle: 'border-borderStrong/70 bg-inputSurface hover:bg-white hover:border-sky-400 text-textPrimary',
                  },
                  {
                    id: 'mr' as AppLanguage,
                    label: 'मराठी (Marathi)',
                    desc: 'मराठीत प्लॅटफॉर्म पहा',
                    active: 'border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-200',
                    idle: 'border-borderStrong/70 bg-inputSurface hover:bg-white hover:border-amber-400 text-textPrimary',
                  },
                ]
              ).map((langOpt) => {
                const isSelected = language === langOpt.id;
                return (
                  <button
                    key={langOpt.id}
                    type="button"
                    onClick={() => {
                      setLanguage(langOpt.id);
                      showToast(`Language changed to ${langOpt.label}.`, 'success');
                    }}
                    className={`patient-settings-option ${
                      isSelected ? 'patient-settings-option-active ' + langOpt.active : langOpt.idle
                    } p-3.5 rounded-xl border-2 text-left transition-all flex items-center gap-3 cursor-pointer`}
                  >
                    <div className="patient-settings-option-icon w-9 h-9 rounded-lg bg-white border border-borderLight flex items-center justify-center flex-shrink-0 text-primary">
                      <Globe className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold block text-[13.5px] leading-tight">{langOpt.label}</span>
                      <span className="text-xs text-textSecondary block mt-0.5">{langOpt.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="patient-settings-divider border-b border-borderLight pb-3">
            <h3 className="font-bold text-textPrimary text-lg">Security &amp; Authentication</h3>
            <p className="text-sm text-textSecondary mt-0.5">
              Protect your AAROVYA account with two-factor authentication and a strong password.
            </p>
          </div>

          <form onSubmit={handleUpdateSecuritySettings} className="space-y-5">
            <div className="patient-settings-section p-5 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-primary space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="font-bold text-textPrimary text-[15px] flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-primary" />
                    Two-Factor Authentication (2FA)
                  </span>
                  <p className="text-[13px] text-textSecondary">
                    Ask for a second verification step when signing in or viewing sensitive records.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={twoFactorEnabled}
                  onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                  className="patient-settings-checkbox w-5 h-5 text-primary rounded border-borderStrong cursor-pointer"
                />
              </div>

              {twoFactorEnabled && (
                <div className="patient-settings-divider pt-3 border-t border-borderLight">
                  <label className="text-[13px] font-bold text-textPrimary block mb-2.5">
                    Preferred Verification Method:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    {[
                      {
                        id: 'authenticator',
                        label: 'Authenticator App',
                        activeClass: 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200',
                        idleClass: 'border-emerald-200 bg-emerald-50/45 hover:border-emerald-400 text-emerald-950',
                        dotClass: 'bg-emerald-600',
                      },
                      {
                        id: 'sms',
                        label: 'SMS Passcode',
                        activeClass: 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200',
                        idleClass: 'border-sky-200 bg-sky-50/45 hover:border-sky-400 text-sky-950',
                        dotClass: 'bg-sky-600',
                      },
                      {
                        id: 'biometric',
                        label: 'Device Biometric',
                        activeClass: 'border-violet-600 bg-violet-50 text-violet-950 ring-2 ring-violet-200',
                        idleClass: 'border-violet-200 bg-violet-50/45 hover:border-violet-400 text-violet-950',
                        dotClass: 'bg-violet-600',
                      },
                    ].map((m) => {
                      const active = mfaMethod === m.id;
                      return (
                        <label
                          key={m.id}
                          className={`patient-settings-option ${
                            active ? 'patient-settings-option-active ' + m.activeClass : m.idleClass
                          } flex items-center justify-between gap-2.5 p-3.5 rounded-xl border-2 cursor-pointer transition-all`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="mfaMethod"
                              checked={active}
                              onChange={() => setMfaMethod(m.id as any)}
                              className="patient-settings-radio text-primary"
                            />
                            <span className="font-bold text-[13.5px]">{m.label}</span>
                          </div>
                          <span className={`patient-settings-dot w-2.5 h-2.5 rounded-full flex-shrink-0 ${m.dotClass}`} />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="patient-settings-section p-5 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-emerald-600 space-y-4">
              <Input
                label="Account Recovery Email"
                type="email"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder="Enter recovery email address"
                helperText="Used to recover your account if you lose access to your primary login."
              />

              <Button type="submit" variant="primary" size="md">
                Save Security Preferences
              </Button>
            </div>
          </form>

          {/* Password Change */}
          <form onSubmit={handlePasswordChange} className="patient-settings-section p-5 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-sky-600 space-y-4">
            <h4 className="font-bold text-textPrimary text-base">Change Password</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Current Password"
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Enter current password"
              />
              <Input
                label="New Password"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>
            <Button type="submit" variant="primary" size="md">
              Update Password
            </Button>
          </form>
        </div>
      )}

      {/* ========================================================
          TAB 2: SOVEREIGN DATA EXPORT & PORTABILITY
      ======================================================== */}
      {activeTab === 'export' && (
        <div className="space-y-6">
          <div className="patient-settings-card bg-white rounded-2xl border-2 border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-5">
            <div className="patient-settings-divider border-b border-borderLight pb-3">
              <h3 className="font-bold text-textPrimary text-lg">Data Export &amp; Downloads</h3>
              <p className="text-sm text-textSecondary mt-0.5">
                Download a complete copy of your records and account history in standard formats.
              </p>
            </div>

            <div className="patient-settings-section patient-settings-export-bar p-4 rounded-2xl bg-primary-50/50 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-navy block text-sm">Generate Complete Health Archive:</span>
                <p className="text-textSecondary">
                  Exports all verified lab reports, prescriptions, timeline events, and consent records in standardized formats.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as any)}
                  options={[
                    { value: 'ABDM_FHIR', label: 'ABDM HL7/FHIR (Standard)' },
                    { value: 'PDF_ARCHIVE', label: 'Comprehensive PDF Dossier' },
                    { value: 'JSON', label: 'Machine-Readable JSON' },
                  ]}
                />
                <Button
                  variant="primary"
                  size="md"
                  isLoading={isExporting}
                  onClick={handleRequestExport}
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  Generate Archive
                </Button>
              </div>
            </div>

            {/* Generated Exports List */}
            <div className="space-y-3 pt-3">
              <h4 className="font-bold text-navy text-xs uppercase tracking-wider">Available Export Packages:</h4>
              {exports.map((exp) => (
                <div key={exp.id} className="patient-settings-item p-4 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-primary flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <FileArchive className="w-4 h-4 text-primary" />
                      <strong className="text-navy">AAROVYA Health Export ({exp.format})</strong>
                      <Badge variant="verified">Ready for Download</Badge>
                    </div>
                    <span className="patient-settings-meta text-slate-400 text-[11px] block mt-1">Generated: {exp.requestDate} · Valid for {exp.expiresAt}</span>
                  </div>

                  <a
                    href={exp.downloadUrl || '#'}
                    download={`aarovya_export_${exp.format.toLowerCase()}.zip`}
                    className="aarovya-btn aarovya-btn--primary aarovya-btn--sm"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download ZIP</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: GRIEVANCE & LEGAL APPEALS
      ======================================================== */}
      {activeTab === 'grievance' && (
        <div className="space-y-6">
          <div className="patient-settings-card bg-white rounded-2xl border-2 border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-5">
            <div className="patient-settings-divider flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-borderLight gap-3">
              <div>
                <h3 className="font-bold text-textPrimary text-lg">
                  {activeRole === 'patient'
                    ? 'Patient Rights, Grievances & Appeals'
                    : 'Support Requests, Grievances & Appeals'}
                </h3>
                <p className="text-sm text-textSecondary mt-0.5">
                  Report issues regarding account access, delayed report verification, or record accuracy.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsComplaintModalOpen(true)}
                leftIcon={<Send className="w-4 h-4" />}
              >
                File Grievance
              </Button>
            </div>

            {/* Complaints List — Clearly Layered Borders & Distinct Surfaces */}
            <div className="space-y-4">
              {complaints.map((c) => (
                <div
                  key={c.id}
                  className="patient-settings-item p-5 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-primary text-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-textPrimary text-[15px]">{c.subject}</strong>
                        <span className="text-xs bg-white border border-borderStrong/60 text-textPrimary font-bold px-2.5 py-0.5 rounded-md">
                          {c.trackingNumber}
                        </span>
                      </div>
                      <span className="text-[13px] text-textSecondary block mt-1">
                        Category: {c.category} · Filed on {c.submittedDate}
                      </span>
                    </div>

                    <Badge variant={c.status === 'Resolved' ? 'verified' : 'pending'}>
                      {c.status}
                    </Badge>
                  </div>

                  <div className="patient-settings-note bg-white p-3.5 rounded-xl border border-borderStrong/60 text-textPrimary text-[13.5px] leading-relaxed shadow-xs">
                    {c.description}
                  </div>

                  {c.resolutionNote && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-[13.5px]">
                      <strong>Resolution Note:</strong> {c.resolutionNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: RETENTION & LEGAL-HOLD RESTRICTIONS
      ======================================================== */}
      {activeTab === 'lifecycle' && (
        <div className="patient-settings-card bg-surface rounded-3xl border-[1.5px] border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-6">
          <div className="patient-settings-divider border-b border-borderLight pb-3">
            <h3 className="font-extrabold text-navy text-base">Statutory Retention & Account Lifecycle Rights</h3>
            <p className="text-xs text-textSecondary mt-0.5">
              ABDM and medical governance legal-hold compliance rules
            </p>
          </div>

          <div className="patient-settings-notice p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
            <span className="font-bold text-sm block flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-600" />
              Statutory Medical Retention Policy:
            </span>
            <p className="leading-relaxed">
              Medical records associated with active medico-legal cases, clinical trials, or hospital inpatient admissions are subject to statutory legal-hold retention rules. Records with active legal-holds cannot be expunged until the hold is formally cleared by the governing healthcare institution.
            </p>
          </div>

          {/* Account Closure Section */}
          <div className="patient-settings-danger-zone p-5 rounded-2xl bg-rose-50/40 border border-rose-200 text-xs space-y-3">
            <div>
              <h4 className="font-extrabold text-danger text-sm">Account Deletion & Data Erasure</h4>
              <p className="text-textSecondary mt-0.5">
                Initiating account closure grants a 30-day statutory grace period during which you can reverse your decision.
              </p>
            </div>

            {closureRequest ? (
              <div className="p-3 bg-white rounded-xl border border-rose-200 space-y-1 text-rose-900">
                <span className="font-bold block">● Account Closure Pending (Active 30-Day Grace Period)</span>
                <p>Grace Period Concludes: {closureRequest.gracePeriodEndDate}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setClosureRequest(null);
                    showToast('Account closure request successfully cancelled.', 'success');
                  }}
                  className="mt-2 text-primary"
                >
                  Cancel Account Closure
                </Button>
              </div>
            ) : (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsClosureModalOpen(true)}
              >
                Request Account Closure
              </Button>
            )}
          </div>
        </div>
      )}

      {/* File Complaint Modal */}
      <Modal isOpen={isComplaintModalOpen} onClose={() => setIsComplaintModalOpen(false)} title="File Healthcare Grievance / Appeal">
        <form onSubmit={handleSubmitComplaint} className="space-y-4 text-xs">
          <Select
            label="Grievance Category"
            value={complaintCategory}
            onChange={(e) => setComplaintCategory(e.target.value as any)}
            options={[
              { value: 'Privacy Breach', label: 'Privacy Breach / Unauthorized Access' },
              { value: 'Incorrect Clinical Data', label: 'Diagnostic Data Inaccuracy' },
              { value: 'Delayed Verification', label: 'Hospital Delayed Verification' },
              { value: 'General', label: 'General System / Grievance Dispute' },
            ]}
          />
          <Input label="Subject" isRequired value={complaintSubject} onChange={(e) => setComplaintSubject(e.target.value)} placeholder="Summary of dispute" />
          <div className="space-y-1.5">
            <label className="type-form-label block">Detailed Statement of Grievance</label>
            <textarea
              required
              rows={4}
              value={complaintDesc}
              onChange={(e) => setComplaintDesc(e.target.value)}
              placeholder="Provide exact event timestamps, practitioner names, and reference records..."
              className="w-full px-3.5 py-2.5 text-[14.5px] placeholder:text-[13px] border border-borderLight rounded-xl"
            />
          </div>
          <div className="pt-4 flex justify-end gap-2 border-t border-borderLight">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsComplaintModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">Submit Grievance</Button>
          </div>
        </form>
      </Modal>

      {/* Account Closure Modal */}
      <Modal isOpen={isClosureModalOpen} onClose={() => setIsClosureModalOpen(false)} title="Request Account Closure">
        <div className="space-y-4 text-xs">
          <p className="text-textSecondary leading-relaxed">
            Please enter the reason for requesting account closure. Your account will enter a 30-day waiting period before permanent deletion.
          </p>
          <Input
            label="Reason for Closure"
            isRequired
            value={closureReason}
            onChange={(e) => setClosureReason(e.target.value)}
            placeholder="Enter reason for closing your account"
          />
          <div className="pt-4 flex justify-end gap-2 border-t border-borderLight">
            <Button variant="outline" size="sm" onClick={() => setIsClosureModalOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleRequestClosure}>
              Confirm Account Closure
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
