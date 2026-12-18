import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { DocumentCard } from '../../components/records/DocumentCard';
import { DocumentPreviewModal } from '../../components/records/DocumentPreviewModal';
import { mockHealthRecords } from '../../data/mockData';
import { HealthRecord, AuthorizedPatientContext, ConsentAccessLog } from '../../types';
import {
  FolderLock,
  ShieldCheck,
  User,
  Users,
  Filter,
  FileCheck2,
  Clock,
  FileText,
  AlertOctagon,
  History,
  CheckCircle2,
  Lock,
  Download,
  Share2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { DoctorService } from '../../services/api';

export const DoctorPatientRecords: React.FC = () => {
  const patientOptions = [
    { id: 'usr-001', name: 'Patient1 (Active Consent)', abhaId: 'ABHA-8291-0428', status: 'active' },
    { id: 'p-002', name: 'Amit Deshmukh (Active Consent)', abhaId: 'ABHA-7182-9301', status: 'active' },
    { id: 'p-revoked', name: 'Kavita Shinde (REVOKED Consent)', abhaId: 'ABHA-3391-7721', status: 'revoked' },
  ];

  const [selectedPatientId, setSelectedPatientId] = useState<string>('usr-001');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // Authorized Context State
  const [authResponse, setAuthResponse] = useState<{
    authorized: boolean;
    context?: AuthorizedPatientContext;
    rejectionReason?: string;
  }>({ authorized: true });

  useEffect(() => {
    DoctorService.getAuthorizedPatientContext('doc-001', selectedPatientId).then(setAuthResponse);
  }, [selectedPatientId]);

  const context = authResponse.context;
  const currentRecords = context?.records || [];

  const filteredRecords = currentRecords.filter((rec) => {
    const matchesSearch =
      rec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.provider.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All'
        ? true
        : selectedCategory === 'Lab'
        ? rec.category.toLowerCase().includes('lab') || rec.category.toLowerCase().includes('blood')
        : selectedCategory === 'Prescription'
        ? rec.category.toLowerCase().includes('prescription')
        : selectedCategory === 'Cardiology'
        ? rec.category.toLowerCase().includes('ecg') || rec.category.toLowerCase().includes('cardio')
        : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Authorized Patient Records Vault"
        subtitle="Resource-level access strictly governed by active ABDM patient consent. Unrestricted access is prohibited."
      />

      {/* ========================================================
          1. PATIENT SELECTOR & STRICT CONSENT GATE
      ======================================================== */}
      <div className="!bg-white p-5 sm:p-6 rounded-2xl border-[1.5px] border-borderLight border-t-4 border-t-primary shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-navy flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              Patient Identity & Authorization Selector
            </label>
            <p className="text-[13px] text-textSecondary mt-0.5">
              Select an individual patient to evaluate current ABDM consent status
            </p>
          </div>

          <div className="w-full sm:w-80">
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm !bg-sky-50 border-2 border-[#0284C7] rounded-xl text-[#0C4A6E] font-bold focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-[#0369A1] transition-all cursor-pointer shadow-2xs"
            >
              {patientOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.abhaId}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ========================================================
            AUTHORIZATION STATUS BANNER
        ======================================================== */}
        {!authResponse.authorized ? (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-[#FEE2E2] via-[#FEF2F2] to-white border-2 border-rose-400 border-l-4 border-l-rose-600 text-danger space-y-3 shadow-xs">
            <div className="flex items-center gap-3">
              <AlertOctagon className="w-6 h-6 text-rose-600 flex-shrink-0" />
              <div>
                <h4 className="font-extrabold text-sm sm:text-base text-rose-900">
                  Access Denied: Resource-Level Consent Required
                </h4>
                <p className="text-[13px] text-rose-700 mt-0.5">
                  {authResponse.rejectionReason}
                </p>
              </div>
            </div>
            <div className="text-xs text-rose-900 !bg-white p-3.5 rounded-xl border border-rose-200">
              <strong>ABDM Clinical Governance Rule:</strong> Clinicians do not possess global record visibility. A valid, active, non-revoked electronic consent artefact must exist for this specific patient and healthcare provider.
            </div>
          </div>
        ) : context ? (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#DCFCE7] via-[#E8F5EE] to-[#D1FAE5] border-2 border-[#16A34A] border-l-4 border-l-[#15803D] space-y-4 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#16734F] to-[#16A34A] text-white font-extrabold flex items-center justify-center text-sm shadow-sm">
                  {context.patientName.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-[#052E16] text-sm sm:text-base">{context.patientName}</h3>
                    <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-900 border border-rose-300">
                      {context.bloodGroup}
                    </span>
                    <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300">
                      {context.age} Yrs • {context.gender}
                    </span>
                    <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#16734F] text-white shadow-2xs">
                      Active ABDM Consent
                    </span>
                  </div>
                  <p className="text-[13px] text-[#14532D] mt-1 font-medium">
                    ABHA Universal ID: <strong className="text-[#052E16] font-mono">{context.abhaId}</strong> • Consent ID: <strong className="text-[#052E16] font-mono">{context.consentRecord.id}</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-end md:self-center">
                <div className="text-right text-xs px-3 py-1.5 rounded-xl !bg-white border-[1.5px] border-emerald-400 shadow-2xs">
                  <span className="text-[10px] text-textSecondary block font-medium">Consent Valid Until</span>
                  <span className="font-extrabold text-emerald-700">{context.consentRecord.expiresDate}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<History className="w-3.5 h-3.5" />}
                  onClick={() => setAuditModalOpen(true)}
                  className="!bg-white border-[#16A34A]/50 text-[#123D2D] hover:!bg-emerald-50"
                >
                  Access Audit Log ({context.accessLogs.length})
                </Button>
              </div>
            </div>

            {/* Consent Scope & Permitted Actions */}
            <div className="pt-3 border-t border-[#16A34A]/25 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[11px] font-bold text-[#14532D] block mb-1">Authorized Purpose</span>
                <span className="font-extrabold text-navy px-3 py-1 rounded-lg !bg-white border border-emerald-300 inline-block shadow-2xs">
                  {context.consentRecord.purpose}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#14532D] block mb-1">Permitted Clinical Actions</span>
                <div className="flex flex-wrap gap-1.5">
                  {context.permittedActions.map((action) => {
                    const actionColors: Record<string, string> = {
                      VIEW: 'bg-sky-100 text-sky-900 border-sky-300',
                      DOWNLOAD: 'bg-emerald-600 text-white border-emerald-700',
                      SHARE: 'bg-violet-100 text-violet-900 border-violet-300',
                      EXTRACT_AI: 'bg-amber-100 text-amber-900 border-amber-300',
                    };
                    return (
                      <span
                        key={action}
                        className={`px-2.5 py-0.5 rounded-md border font-bold text-[10.5px] uppercase tracking-wider ${
                          actionColors[action] || '!bg-white border-sky-300 text-primary'
                        }`}
                      >
                        {action}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* ========================================================
          2. RECORDS PRESENTATION (ONLY IF AUTHORIZED)
      ======================================================== */}
      {authResponse.authorized && (
        <>
          {/* Search & Category Filter Bar */}
          <div className="!bg-white p-3.5 rounded-2xl border-[1.5px] border-borderLight shadow-card flex flex-col sm:flex-row items-center gap-3">
            <div className="flex-1 w-full">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search authorized records by document name, test type, or facility..."
              />
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-surfaceElevated border border-borderLight rounded-xl overflow-x-auto w-full sm:w-auto">
              {['All', 'Lab', 'Prescription', 'Cardiology'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-primary text-white border-primary shadow-xs'
                      : 'bg-white border-borderLight text-textPrimary hover:text-primary hover:bg-primary-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Filtered Records Grid */}
          {filteredRecords.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRecords.map((rec) => (
                <DocumentCard key={rec.id} record={rec} onView={setSelectedRecord} />
              ))}
            </div>
          ) : (
            <div className="bg-surface rounded-2xl border-2 border-borderLight p-12 text-center space-y-3">
              <FolderLock className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="font-bold text-navy text-base">No Records Authorized Under Current Consent</h4>
              <p className="text-[13px] text-textSecondary max-w-sm mx-auto">
                The patient's active consent scope may restrict specific categories. If further records are required, submit an additional access request.
              </p>
            </div>
          )}
        </>
      )}

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        record={selectedRecord}
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />

      {/* Access History Audit Modal */}
      <Modal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        title="Consent Access History & Security Audit"
        description="Immutable timestamped record of all clinical access to this patient's medical data"
      >
        <div className="space-y-3 text-xs">
          {context?.accessLogs && context.accessLogs.length > 0 ? (
            <div className="divide-y divide-borderLight border border-borderLight rounded-2xl overflow-hidden">
              {context.accessLogs.map((log) => (
                <div key={log.id} className="p-3 bg-surface flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-navy block">{log.resourceTitle}</span>
                    <span className="text-[11px] text-textSecondary">
                      Action: <strong className="text-primary">{log.action.replace('_', ' ')}</strong> by {log.accessorName} ({log.accessorRole})
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-textSecondary px-2 py-1 bg-slate-100 rounded-lg">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-textSecondary text-center py-4">No access events recorded yet for this active consent session.</p>
          )}

          <div className="pt-2 flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setAuditModalOpen(false)}>
              Close Audit Trail
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
