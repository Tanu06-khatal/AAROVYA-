import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Tabs } from '../../components/common/Tabs';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { ConsentSummaryCard } from '../../components/common/ConsentSummaryCard';
import { mockConsentRecords } from '../../data/mockData';
import { ConsentRecord, ConsentAccessLog } from '../../types';
import {
  Lock,
  ShieldCheck,
  Clock,
  Trash2,
  CheckCircle2,
  History,
  AlertTriangle,
  Plus,
  Eye,
  Download,
  Share2,
  Bot,
  Building2,
  UserCheck,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { ConsentService } from '../../services/api';
import { validateRequiredText } from '../../utils/validation';

export const ConsentPrivacyCenter: React.FC = () => {
  const [consents, setConsents] = useState<ConsentRecord[]>(mockConsentRecords);
  const [activeTab, setActiveTab] = useState<'active' | 'expired' | 'revoked' | 'history'>('active');
  const [revokeTarget, setRevokeTarget] = useState<ConsentRecord | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  // New Grant Wizard Modal
  const [isGrantModalOpen, setIsGrantModalOpen] = useState(false);
  const [isGrantPreviewOpen, setIsGrantPreviewOpen] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientRole, setRecipientRole] = useState('Consulting Physician');
  const [consentPurpose, setConsentPurpose] = useState<ConsentRecord['purpose']>('Care Delivery');
  const [accessDuration, setAccessDuration] = useState('7 Days');
  const [scopeRecords, setScopeRecords] = useState({
    reports: true,
    prescriptions: true,
    timeline: true,
    vitals: false,
    insurance: false,
  });
  const [actionsAllowed, setActionsAllowed] = useState({
    view: true,
    download: false,
    share: false,
    extract_ai: true,
  });

  const { showToast } = useNotifications();

  const handleRevokeConfirm = async () => {
    if (revokeTarget) {
      setIsRevoking(true);
      await ConsentService.revoke(revokeTarget.id);
      setConsents(prev => prev.map(c => c.id === revokeTarget.id ? { ...c, status: 'revoked' } : c));
      setIsRevoking(false);
      showToast(`Access consent immediately revoked for ${revokeTarget.entityName}. All active sessions terminated.`, 'success');
      setRevokeTarget(null);
    }
  };

  const handleCreateGrant = async () => {
    const recRes = validateRequiredText(recipientName, 'Recipient name', 2, 120);
    if (!recRes.valid) {
      showToast(recRes.error || 'Recipient name is required.', 'error');
      return;
    }

    const selectedScopes: string[] = [];
    if (scopeRecords.reports) selectedScopes.push('Lab Reports');
    if (scopeRecords.prescriptions) selectedScopes.push('Prescriptions');
    if (scopeRecords.timeline) selectedScopes.push('Clinical Timeline');
    if (scopeRecords.vitals) selectedScopes.push('Health Vitals');
    if (scopeRecords.insurance) selectedScopes.push('Insurance Claims');

    if (selectedScopes.length === 0) {
      showToast('Select at least one record category to share.', 'error');
      return;
    }

    const selectedActions: ('view' | 'download' | 'share' | 'extract_ai')[] = [];
    if (actionsAllowed.view) selectedActions.push('view');
    if (actionsAllowed.download) selectedActions.push('download');
    if (actionsAllowed.share) selectedActions.push('share');
    if (actionsAllowed.extract_ai) selectedActions.push('extract_ai');

    if (selectedActions.length === 0) {
      showToast('Select at least one permitted action.', 'error');
      return;
    }

    const newGrant = await ConsentService.createGrant({
      entityName: recipientName.trim(),
      entityRole: recipientRole,
      purpose: consentPurpose,
      accessItems: selectedScopes,
      permittedActions: selectedActions,
      expiresDate: accessDuration,
    });

    setConsents([newGrant, ...consents]);
    setIsGrantPreviewOpen(false);
    setIsGrantModalOpen(false);
    setRecipientName('');
    showToast(`Consent grant created for ${newGrant.entityName}.`, 'success');
  };

  const activeList = consents.filter(c => c.status === 'active');
  const expiredList = consents.filter(c => c.status === 'expired');
  const revokedList = consents.filter(c => c.status === 'revoked');

  // Flatten all access logs for history tab
  const allAccessLogs = consents.flatMap(c =>
    (c.accessHistory || []).map(h => ({
      ...h,
      entityName: c.entityName,
      purpose: c.purpose,
    }))
  );

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Sharing & Consent Management"
        subtitle="Manage who can view your records, set permitted actions, and revoke access anytime"
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsGrantModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Consent Grant
          </Button>
        }
      />

      {/* Summary Strip with Decorative Color-Coded Borders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border-2 border-emerald-200 border-l-4 border-l-emerald-600 shadow-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-800 block">Active Grants</span>
            <span className="text-2xl font-bold text-textPrimary mt-0.5 block">{activeList.length}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border-2 border-amber-200 border-l-4 border-l-amber-500 shadow-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-amber-800 block">Expired Grants</span>
            <span className="text-2xl font-bold text-textPrimary mt-0.5 block">{expiredList.length}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border-2 border-rose-200 border-l-4 border-l-rose-600 shadow-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-rose-800 block">Revoked Grants</span>
            <span className="text-2xl font-bold text-textPrimary mt-0.5 block">{revokedList.length}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center">
            <Trash2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs
        tabs={[
          { id: 'active', label: 'Active Grants', count: activeList.length, icon: <ShieldCheck className="w-4 h-4" /> },
          { id: 'expired', label: 'Expired Grants', count: expiredList.length, icon: <Clock className="w-4 h-4" /> },
          { id: 'revoked', label: 'Revoked Grants', count: revokedList.length, icon: <Trash2 className="w-4 h-4" /> },
          { id: 'history', label: 'Access Audit History', count: allAccessLogs.length, icon: <History className="w-4 h-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(t) => setActiveTab(t as any)}
      />

      {/* ========================================================
          ACTIVE GRANTS TAB
      ======================================================== */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          {activeList.length > 0 ? (
            activeList.map((consent) => {
              const isDoctor =
                consent.entityRole.toLowerCase().includes('doctor') ||
                consent.entityRole.toLowerCase().includes('cardio') ||
                consent.entityRole.toLowerCase().includes('physician');
              return (
                <div
                  key={consent.id}
                  className={`bg-white rounded-2xl border-2 border-borderLight border-l-4 ${isDoctor ? 'border-l-sky-600' : 'border-l-orange-600'
                    } p-6 shadow-card hover:shadow-elevated transition-all space-y-4`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${isDoctor
                          ? 'bg-sky-50 border-sky-200 text-sky-700'
                          : 'bg-orange-50 border-orange-200 text-orange-700'
                          }`}
                      >
                        {isDoctor ? <UserCheck className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h4 className="font-bold text-textPrimary text-base">{consent.entityName}</h4>
                          <Badge variant="verified">Active Grant</Badge>
                        </div>
                        <p className="text-[13px] text-textSecondary mt-0.5">
                          {consent.entityRole} · Purpose: <strong className="text-textPrimary">{consent.purpose}</strong>
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRevokeTarget(consent)}
                      leftIcon={<Trash2 className="w-3.5 h-3.5 text-danger" />}
                      className="text-danger hover:bg-rose-50 border-rose-300 font-semibold"
                    >
                      Revoke Immediately
                    </Button>
                  </div>

                {/* Scope & Permitted Actions Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] pt-3.5 border-t border-borderLight">
                  <div className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-200">
                    <span className="font-bold text-emerald-900 text-xs uppercase tracking-wider block mb-2">
                      Authorized Record Scope
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {consent.accessItems.map((item, idx) => {
                        const scopePillStyles = [
                          'bg-emerald-50 text-emerald-800 border-emerald-200',
                          'bg-sky-50 text-sky-800 border-sky-200',
                          'bg-violet-50 text-violet-800 border-violet-200',
                          'bg-amber-50 text-amber-800 border-amber-200',
                        ];
                        return (
                          <span
                            key={idx}
                            className={`font-bold px-2.5 py-1 rounded-lg border text-xs ${scopePillStyles[idx % scopePillStyles.length]}`}
                          >
                            {item}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-sky-50/40 border border-sky-200">
                    <span className="font-bold text-sky-900 text-xs uppercase tracking-wider block mb-2">
                      Permitted Actions
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(consent.permittedActions || ['view']).map((action, idx) => {
                        const actionStyles: Record<string, string> = {
                          view: 'bg-sky-50 text-sky-800 border-sky-200',
                          download: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                          share: 'bg-amber-50 text-amber-800 border-amber-200',
                          extract_ai: 'bg-teal-50 text-teal-800 border-teal-200',
                        };
                        return (
                          <span
                            key={idx}
                            className={`font-bold px-2.5 py-1 rounded-lg border text-xs capitalize ${
                              actionStyles[action] || 'bg-slate-50 text-slate-800 border-slate-200'
                            }`}
                          >
                            {action.replace('_', ' ')}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-textSecondary pt-2.5 border-t border-borderLight">
                  <span className="font-medium">Issued: <strong className="text-textPrimary">{consent.grantedDate}</strong></span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 font-semibold text-amber-900">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Expires: {consent.expiresDate}</span>
                  </span>
                </div>
              </div>
              );
            })
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border-2 border-borderLight text-textSecondary text-sm">
              No active consent grants. Your medical records remain private until you share them.
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          EXPIRED GRANTS TAB
      ======================================================== */}
      {activeTab === 'expired' && (
        <div className="space-y-4">
          {expiredList.map((consent) => (
            <div key={consent.id} className="bg-white rounded-3xl border border-borderLight p-6 shadow-card opacity-70">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-navy text-base">{consent.entityName}</h4>
                  <p className="text-xs text-textSecondary">{consent.entityRole} · Purpose: {consent.purpose}</p>
                </div>
                <Badge variant="neutral">Expired</Badge>
              </div>
              <div className="text-xs text-textSecondary mt-2">
                Expired on {consent.expiresDate}. Access privileges automatically terminated.
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          REVOKED GRANTS TAB
      ======================================================== */}
      {activeTab === 'revoked' && (
        <div className="space-y-4">
          {revokedList.map((consent) => (
            <div key={consent.id} className="bg-white rounded-3xl border border-rose-100 p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-navy text-base">{consent.entityName}</h4>
                  <p className="text-xs text-textSecondary">{consent.entityRole} · Purpose: {consent.purpose}</p>
                </div>
                <Badge variant="rejected">Revoked by Patient</Badge>
              </div>
              <div className="text-xs text-rose-700 mt-2 font-medium">
                Consent revoked. Cryptographic access tokens destroyed immediately.
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          ACCESS AUDIT HISTORY TAB
      ======================================================== */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-3xl border border-borderLight overflow-hidden shadow-card">
          <div className="p-4 border-b border-borderLight bg-slate-50 flex items-center justify-between">
            <span className="font-bold text-navy text-xs uppercase tracking-wider">Access Audit Trail</span>
            <span className="text-[11px] text-textSecondary">Tamper-evident logs</span>
          </div>
          <div className="divide-y divide-borderLight text-xs">
            {allAccessLogs.map((log, idx) => (
              <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-navy">{log.accessorName}</strong>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-semibold">{log.accessorRole}</span>
                  </div>
                  <p className="text-textSecondary">
                    Action: <strong className="text-primary">{log.action.replace('_', ' ')}</strong> on <em>"{log.resourceTitle}"</em>
                  </p>
                </div>
                <span className="text-[11px] text-slate-400">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Grant Wizard Modal */}
      <Modal isOpen={isGrantModalOpen} onClose={() => setIsGrantModalOpen(false)} title="Issue Sovereign Consent Grant">
        <div className="space-y-4 text-xs">
          <Input
            label="Recipient Practitioner or Facility"
            isRequired
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="e.g. Dr. Priya Sharma / City Hospital"
          />

          <Select
            label="Recipient Role / Category"
            value={recipientRole}
            onChange={(e) => setRecipientRole(e.target.value)}
            options={[
              { value: 'Consulting Physician', label: 'Consulting Physician / Specialist' },
              { value: 'Diagnostic Laboratory', label: 'Diagnostic Laboratory Staff' },
              { value: 'Hospital Department', label: 'Inpatient Hospital Department' },
              { value: 'Insurance Adjudicator', label: 'Health Insurance Claims Officer' },
            ]}
          />

          <Select
            label="Specific Purpose of Access"
            value={consentPurpose}
            onChange={(e) => setConsentPurpose(e.target.value as any)}
            options={[
              { value: 'Care Delivery', label: 'Active Clinical Care Delivery' },
              { value: 'Second Opinion', label: 'Second Medical Opinion' },
              { value: 'Diagnostic Evaluation', label: 'Diagnostic Lab Evaluation' },
              { value: 'Emergency Trauma', label: 'Emergency Trauma Stabilization' },
              { value: 'Insurance Verification', label: 'Insurance Claim Verification' },
            ]}
          />

          <Select
            label="Access Duration"
            value={accessDuration}
            onChange={(e) => setAccessDuration(e.target.value)}
            options={[
              { value: '1 Hour', label: '1 Hour (Emergency Consultation)' },
              { value: '24 Hours', label: '24 Hours (Day Consultation)' },
              { value: '7 Days', label: '7 Days (Standard Followup Window)' },
              { value: '30 Days', label: '30 Days (Ongoing Treatment Course)' },
            ]}
          />

          {/* Scope Selection */}
          <div className="space-y-1.5 pt-2 border-t border-borderLight">
            <span className="font-bold text-navy block">Authorized Document Scopes:</span>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={scopeRecords.reports} onChange={(e) => setScopeRecords({ ...scopeRecords, reports: e.target.checked })} className="rounded text-primary" />
                <span>Lab & Diagnostic Reports</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={scopeRecords.prescriptions} onChange={(e) => setScopeRecords({ ...scopeRecords, prescriptions: e.target.checked })} className="rounded text-primary" />
                <span>Prescriptions & Medications</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={scopeRecords.timeline} onChange={(e) => setScopeRecords({ ...scopeRecords, timeline: e.target.checked })} className="rounded text-primary" />
                <span>Full Clinical Timeline</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={scopeRecords.vitals} onChange={(e) => setScopeRecords({ ...scopeRecords, vitals: e.target.checked })} className="rounded text-primary" />
                <span>Health Analytics & Vitals</span>
              </label>
            </div>
          </div>

          {/* Action Permissions */}
          <div className="space-y-1.5 pt-2 border-t border-borderLight">
            <span className="font-bold text-navy block">Permitted Actions:</span>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={actionsAllowed.view} onChange={(e) => setActionsAllowed({ ...actionsAllowed, view: e.target.checked })} className="rounded text-primary" />
                <span>View Records Online</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={actionsAllowed.download} onChange={(e) => setActionsAllowed({ ...actionsAllowed, download: e.target.checked })} className="rounded text-primary" />
                <span>Download Encrypted PDF</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={actionsAllowed.extract_ai} onChange={(e) => setActionsAllowed({ ...actionsAllowed, extract_ai: e.target.checked })} className="rounded text-primary" />
                <span>Permit AI Parameter Extraction</span>
              </label>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-borderLight">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsGrantModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="button" onClick={() => setIsGrantPreviewOpen(true)}>
              Preview Consent Notice
            </Button>
          </div>
        </div>
      </Modal>

      {/* Consent Preview Modal */}
      <Modal isOpen={isGrantPreviewOpen} onClose={() => setIsGrantPreviewOpen(false)} title="Review Sovereign Consent Notice">
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-primary-50/50 border border-primary/20 space-y-2">
            <div className="flex justify-between border-b border-primary/20 pb-2">
              <span className="text-textSecondary">Grantee:</span>
              <strong className="text-navy">{recipientName || 'Practitioner'} ({recipientRole})</strong>
            </div>
            <div className="flex justify-between border-b border-primary/20 pb-2">
              <span className="text-textSecondary">Purpose of Use:</span>
              <strong className="text-navy">{consentPurpose}</strong>
            </div>
            <div className="flex justify-between border-b border-primary/20 pb-2">
              <span className="text-textSecondary">Valid Duration:</span>
              <strong className="text-navy">{accessDuration}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-textSecondary">Revocation Policy:</span>
              <span className="font-bold text-emerald-800">Sovereign 1-click immediate revocation guaranteed</span>
            </div>
          </div>

          <p className="text-textSecondary leading-relaxed">
            By issuing this consent, you grant time-bound access to the specified clinical records solely for the declared purpose under ABDM data principles. You retain the sovereign right to revoke this consent at any moment.
          </p>

          <div className="pt-4 flex justify-end gap-2 border-t border-borderLight">
            <Button variant="outline" size="sm" onClick={() => setIsGrantPreviewOpen(false)}>Back to Edit</Button>
            <Button variant="primary" size="sm" onClick={handleCreateGrant} leftIcon={<ShieldCheck className="w-4 h-4" />}>
              Sign & Issue Grant
            </Button>
          </div>
        </div>
      </Modal>

      {/* Revocation Confirmation Dialog */}
      {revokeTarget && (
        <ConfirmationDialog
          isOpen={!!revokeTarget}
          onClose={() => setRevokeTarget(null)}
          onConfirm={handleRevokeConfirm}
          title="Revoke Data Access Consent?"
          message={`Are you sure you want to revoke access permissions for ${revokeTarget.entityName}? All active viewing sessions and cached decryption keys will be terminated immediately.`}
          confirmText="Yes, Revoke Access"
          variant="danger"
          isLoading={isRevoking}
        />
      )}
    </div>
  );
};
