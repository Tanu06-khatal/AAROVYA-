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
import { PatientRightsService } from '../../services/api';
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
} from 'lucide-react';

export const SettingsSecurity: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useNotifications();

  const [activeTab, setActiveTab] = useState<'security' | 'export' | 'grievance' | 'lifecycle'>('security');

  // Security Form States
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user?.mfaEnabled ?? true);
  const [mfaMethod, setMfaMethod] = useState<'sms' | 'authenticator' | 'biometric'>(
    user?.mfaMethod === 'none' ? 'sms' : (user?.mfaMethod || 'authenticator')
  );
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState(user?.recoveryEmail || 'recovery.patient1@gmail.com');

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
    setOldPassword('');
    setNewPassword('');
    showToast('Password changed successfully. New session token generated.', 'success');
  };

  const handleUpdateSecuritySettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      mfaEnabled: twoFactorEnabled,
      mfaMethod,
      recoveryEmail,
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
    <div className="space-y-6 w-full">
      <PageHeader
        title="Settings & Sovereign Patient Rights"
        subtitle="Manage credentials, MFA, data exports, clinical grievances, and legal retention settings"
      />

      {/* Navigation Tabs */}
      <Tabs
        tabs={[
          { id: 'security', label: 'Security & 2FA', icon: <Lock className="w-4 h-4" /> },
          { id: 'export', label: 'Sovereign Data Export', count: exports.length, icon: <Download className="w-4 h-4" /> },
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
        <div className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-6">
          <div className="border-b border-borderLight pb-3">
            <h3 className="font-extrabold text-navy text-base">Security & Authentication</h3>
            <p className="text-xs text-textSecondary mt-0.5">Protect your sovereign health locker with multi-factor authentication</p>
          </div>

          <form onSubmit={handleUpdateSecuritySettings} className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="font-bold text-navy text-sm flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-primary" />
                    Two-Factor Authentication (2FA)
                  </span>
                  <p className="text-xs text-textSecondary">
                    Require secondary authentication when accessing clinical records
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={twoFactorEnabled}
                  onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                  className="w-4 h-4 text-primary rounded"
                />
              </div>

              {twoFactorEnabled && (
                <div className="pt-2 border-t border-slate-200">
                  <label className="text-xs font-bold text-navy block mb-2">Preferred Challenge Method:</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {[
                      { id: 'authenticator', label: 'Authenticator App (TOTP)' },
                      { id: 'sms', label: 'SMS One-Time Passcode' },
                      { id: 'biometric', label: 'Biometric / Passkey' },
                    ].map((m) => (
                      <label key={m.id} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer">
                        <input
                          type="radio"
                          name="mfaMethod"
                          checked={mfaMethod === m.id}
                          onChange={() => setMfaMethod(m.id as any)}
                          className="text-primary"
                        />
                        <span className="font-semibold text-navy">{m.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Input
              label="Account Recovery Email"
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              placeholder="recovery@example.com"
              helperText="Used to recover sovereign cryptographic access if primary device is lost"
            />

            <Button type="submit" variant="primary" size="sm">
              Save Security Preferences
            </Button>
          </form>

          {/* Password Change */}
          <form onSubmit={handlePasswordChange} className="pt-6 border-t border-borderLight space-y-4 text-xs">
            <h4 className="font-bold text-navy text-xs uppercase tracking-wider">Change Password</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Current Password"
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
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
            <Button type="submit" variant="outline" size="sm">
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
          <div className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-4">
            <div className="border-b border-borderLight pb-3">
              <h3 className="font-extrabold text-navy text-base">Sovereign Data Portability & Export</h3>
              <p className="text-xs text-textSecondary mt-0.5">
                Under ABDM and data sovereignty principles, you may export your entire digital health locker at any time.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-primary-50/50 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-navy block text-sm">Generate Complete Health Archive:</span>
                <p className="text-textSecondary">
                  Exports all verified lab reports, prescriptions, timeline events, and consent records in standardized formats.
                </p>
              </div>

              <div className="flex items-center gap-3">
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
                <div key={exp.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileArchive className="w-4 h-4 text-primary" />
                      <strong className="text-navy">AAROVYA Health Export ({exp.format})</strong>
                      <Badge variant="verified">Ready for Download</Badge>
                    </div>
                    <span className="text-slate-400 text-[11px] block mt-1">Generated: {exp.requestDate} · Valid for {exp.expiresAt}</span>
                  </div>

                  <a
                    href={exp.downloadUrl || '#'}
                    download={`aarovya_export_${exp.format.toLowerCase()}.zip`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary-dark transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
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
          <div className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-borderLight gap-3">
              <div>
                <h3 className="font-extrabold text-navy text-base">Patient Rights, Grievances & Appeals</h3>
                <p className="text-xs text-textSecondary mt-0.5">
                  File formal disputes regarding unauthorized data access, delayed verification, or diagnostic discrepancies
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

            {/* Complaints List */}
            <div className="space-y-3">
              {complaints.map((c) => (
                <div key={c.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-navy text-sm">{c.subject}</strong>
                        <span className="text-[10px] bg-slate-200 text-slate-800 font-bold px-2 py-0.5 rounded">
                          {c.trackingNumber}
                        </span>
                      </div>
                      <span className="text-textSecondary block mt-0.5">Category: {c.category} · Filed on {c.submittedDate}</span>
                    </div>

                    <Badge variant={c.status === 'Resolved' ? 'verified' : 'pending'}>
                      {c.status}
                    </Badge>
                  </div>

                  <p className="text-slate-600 bg-white p-3 rounded-xl border border-slate-100 leading-relaxed">
                    {c.description}
                  </p>

                  {c.resolutionNote && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                      <strong>Ombudsman Resolution:</strong> {c.resolutionNote}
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
        <div className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-6">
          <div className="border-b border-borderLight pb-3">
            <h3 className="font-extrabold text-navy text-base">Statutory Retention & Account Lifecycle Rights</h3>
            <p className="text-xs text-textSecondary mt-0.5">
              ABDM and medical governance legal-hold compliance rules
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
            <span className="font-bold text-sm block flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-600" />
              Statutory Medical Retention Policy:
            </span>
            <p className="leading-relaxed">
              Medical records associated with active medico-legal cases, clinical trials, or hospital inpatient admissions are subject to statutory legal-hold retention rules. Records with active legal-holds cannot be expunged until the hold is formally cleared by the governing healthcare institution.
            </p>
          </div>

          {/* Account Closure Section */}
          <div className="p-5 rounded-2xl bg-rose-50/40 border border-rose-200 text-xs space-y-3">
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
          <div className="space-y-1">
            <label className="font-bold text-navy uppercase tracking-wider block text-[11px]">Detailed Statement of Grievance</label>
            <textarea
              required
              rows={4}
              value={complaintDesc}
              onChange={(e) => setComplaintDesc(e.target.value)}
              placeholder="Provide exact event timestamps, practitioner names, and reference records..."
              className="w-full px-3 py-2 text-xs border border-borderLight rounded-xl"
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
            Please state the reason for requesting account closure. Your account will enter a 30-day grace period. After 30 days, your sovereign credentials will be deleted, subject to medical legal-hold restrictions.
          </p>
          <Input
            label="Reason for Closure"
            isRequired
            value={closureReason}
            onChange={(e) => setClosureReason(e.target.value)}
            placeholder="e.g. Relocating abroad, consolidating medical lockers"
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
