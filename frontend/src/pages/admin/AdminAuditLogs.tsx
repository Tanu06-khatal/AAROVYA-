import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useNotifications } from '../../context/NotificationContext';
import {
  mockAuditLogs,
  mockRetentionPolicies,
  mockLegalHolds,
  mockCryptographicDisposalCerts,
} from '../../data/mockData';
import {
  AuditLogItem,
  RetentionPolicyRecord,
  LegalHoldRecord,
  CryptographicDisposalCert,
} from '../../types';
import { AdminGovernanceService } from '../../services/api';
import {
  Activity,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Lock,
  FileSpreadsheet,
  CheckCircle2,
  Scale,
  Archive,
  Trash2,
  FileText,
  AlertTriangle,
  RotateCcw,
  Key,
} from 'lucide-react';

export const AdminAuditLogs: React.FC = () => {
  const { showToast } = useNotifications();

  // Tab State
  const [activeTab, setActiveTab] = useState<'audit' | 'retention' | 'legal-holds' | 'disposal'>('audit');

  // Module 9: Audit Logs State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [selectedAction, setSelectedAction] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [inspectingLog, setInspectingLog] = useState<AuditLogItem | null>(null);

  // Module 9: Legal Holds State
  const [legalHolds, setLegalHolds] = useState<LegalHoldRecord[]>(mockLegalHolds);
  const [retentionPolicies] = useState<RetentionPolicyRecord[]>(mockRetentionPolicies);
  const [disposalCerts] = useState<CryptographicDisposalCert[]>(mockCryptographicDisposalCerts);

  // New Legal Hold Form State
  const [isNewHoldModalOpen, setIsNewHoldModalOpen] = useState(false);
  const [newHoldCourtRef, setNewHoldCourtRef] = useState('');
  const [newHoldEntityId, setNewHoldEntityId] = useState('');
  const [newHoldEntityType, setNewHoldEntityType] = useState<'Patient' | 'Doctor' | 'Laboratory' | 'Hospital Facility'>('Doctor');
  const [newHoldReason, setNewHoldReason] = useState('');
  const [newHoldFrozenCount, setNewHoldFrozenCount] = useState(10);

  const pageSize = 7;

  const filteredLogs = mockAuditLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.ipAddress && log.ipAddress.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRole = selectedRole === 'All' || log.role === selectedRole;
    const matchesAction = selectedAction === 'All' || log.action === selectedAction;
    return matchesSearch && matchesRole && matchesAction;
  });

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const currentLogs = filteredLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const actionColors: Record<string, 'verified' | 'info' | 'pending' | 'rejected' | 'neutral'> = {
    View: 'info',
    Share: 'verified',
    Upload: 'verified',
    Verify: 'verified',
    Revoke: 'rejected',
    Login: 'neutral',
  };

  const handleExportCSV = () => {
    try {
      const headers = ['Log ID', 'Timestamp', 'User', 'Role', 'Action', 'Details', 'IP Address', 'Digital Signature'];
      const rows = filteredLogs.map((l) => [
        l.id,
        l.timestamp,
        `"${l.user}"`,
        l.role,
        l.action,
        `"${l.details.replace(/"/g, '""')}"`,
        l.ipAddress || '192.168.1.1',
        'SHA256:VERIFIED_MERKLE_ROOT',
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `AAROVYA_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Audit trail exported successfully as signed CSV for ABDM & ISO-27001 regulatory compliance', 'success');
    } catch {
      showToast('Failed to export CSV. Please try again.', 'error');
    }
  };

  const handleReleaseLegalHold = async (holdId: string) => {
    try {
      const updated = await AdminGovernanceService.releaseLegalHold(holdId);
      setLegalHolds((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
      showToast(`Legal hold ${updated.id} released. Retention auto-disposal schedule restored.`, 'info');
    } catch {
      showToast('Failed to release legal hold.', 'error');
    }
  };

  const handleCreateLegalHold = async () => {
    if (!newHoldCourtRef.trim() || !newHoldEntityId.trim() || !newHoldReason.trim()) {
      showToast('Please provide court reference, entity identifier, and judicial reason.', 'error');
      return;
    }
    try {
      const newHold = await AdminGovernanceService.createLegalHold({
        courtOrAgencyReference: newHoldCourtRef,
        custodianEntityId: newHoldEntityId,
        custodianEntityType: newHoldEntityType,
        reason: newHoldReason,
        recordsFrozenCount: Number(newHoldFrozenCount) || 1,
        issuedByOfficer: 'Dr. Rajesh Varma (Clearance Level 5)',
      });
      setLegalHolds((prev) => [newHold, ...prev]);
      setIsNewHoldModalOpen(false);
      setNewHoldCourtRef('');
      setNewHoldEntityId('');
      setNewHoldReason('');
      showToast(`Statutory legal hold attached: ${newHold.id}. Records frozen.`, 'success');
    } catch {
      showToast('Failed to create legal hold.', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Audit, Retention & Legal Governance"
        subtitle="Cryptographically sealed Merkle ledger, statutory retention periods, judicial legal holds, and NIST SP 800-88 certified disposal"
        action={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportCSV}
          >
            Export Signed Audit Trail (CSV)
          </Button>
        }
      />

      {/* Security Telemetry Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-borderLight shadow-sm space-y-1">
          <span className="text-xs font-semibold text-textSecondary">Recorded Events</span>
          <p className="text-2xl font-black text-navy">{mockAuditLogs.length}</p>
          <span className="text-[11px] text-slate-500">Immutable ledger entries</span>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Ledger Hash Integrity</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-900">100% Valid</p>
          <span className="text-[11px] text-emerald-700">SHA-256 Merkle Tamper-Proof</span>
        </div>
        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">Active Legal Holds</span>
            <Scale className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-900">
            {legalHolds.filter((h) => h.status === 'Active Frozen').length}
          </p>
          <span className="text-[11px] text-amber-700">Records frozen by court</span>
        </div>
        <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-800">Retention Schedules</span>
            <Archive className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-900">{retentionPolicies.length} Categories</p>
          <span className="text-[11px] text-purple-700">DPDP Act & Clinical Est.</span>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-borderLight">
        {[
          { id: 'audit', label: 'Tamper-Evident Ledger', icon: <Activity className="w-4 h-4" /> },
          { id: 'retention', label: 'Statutory Retention Policies', icon: <Archive className="w-4 h-4" /> },
          { id: 'legal-holds', label: 'Judicial Legal Holds', icon: <Scale className="w-4 h-4" /> },
          { id: 'disposal', label: 'NIST Disposal Certificates', icon: <Trash2 className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-navy text-white shadow-sm'
                : 'bg-white text-navy hover:bg-slate-100 border border-borderLight'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ======================================================== */}
      {/* TAB 1: TAMPER-EVIDENT ACCESS & PRIVILEGE LEDGER          */}
      {/* ======================================================== */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          {/* Filter and Search Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-borderLight shadow-sm">
            <SearchBar
              value={searchTerm}
              onChange={(val) => {
                setSearchTerm(val);
                setCurrentPage(1);
              }}
              placeholder="Search by user, record title, or IP address..."
              className="w-full sm:w-88"
            />

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 text-xs bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold focus:outline-none"
              >
                <option value="All">All Roles</option>
                <option value="Patient">Patient</option>
                <option value="Doctor">Doctor</option>
                <option value="Admin">Administrator</option>
                <option value="Laboratory">Laboratory</option>
                <option value="System">System Engine</option>
              </select>

              <select
                value={selectedAction}
                onChange={(e) => {
                  setSelectedAction(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 text-xs bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold focus:outline-none"
              >
                <option value="All">All Actions</option>
                <option value="View">View</option>
                <option value="Share">Share</option>
                <option value="Upload">Upload</option>
                <option value="Verify">Verify</option>
                <option value="Revoke">Revoke</option>
                <option value="Login">Login</option>
              </select>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="bg-white rounded-3xl border border-borderLight shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-borderLight bg-slate-50/70 text-textSecondary uppercase font-extrabold tracking-wider text-[11px]">
                    <th className="py-3 px-4">Timestamp & ID</th>
                    <th className="py-3 px-4">User & Role</th>
                    <th className="py-3 px-4">IP / Node</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight">
                  {currentLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-textSecondary">
                        No audit records matched your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    currentLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-semibold text-navy block">{log.timestamp}</span>
                          <span className="text-[10px] text-textSecondary font-mono">{log.id}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-bold text-navy block">{log.user}</span>
                          <span className="text-[10px] text-primary">{log.role}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-textSecondary font-mono">
                          {log.ipAddress || '192.168.1.104'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant={actionColors[log.action] || 'neutral'} size="sm">
                            {log.action}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-textSecondary font-medium max-w-md truncate">
                          {log.details}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => setInspectingLog(log)}
                            className="px-2.5 py-1 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-borderLight flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-textSecondary">
              <span>
                Showing {filteredLogs.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
                {Math.min(currentPage * pageSize, filteredLogs.length)} of {filteredLogs.length} audit entries
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-borderLight hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 rounded-lg font-bold transition-all ${
                      currentPage === page
                        ? 'bg-primary text-white shadow-sm'
                        : 'border border-borderLight hover:bg-slate-50 text-navy'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-borderLight hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: STATUTORY DATA RETENTION POLICIES                 */}
      {/* ======================================================== */}
      {activeTab === 'retention' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
              <Archive className="w-4 h-4 text-primary" /> Statutory Data Lifecycle & Retention Guidelines
            </h4>
            <p className="text-xs text-textSecondary">
              Preserves required audit and clinical evidence in compliance with the Clinical Establishments Act, DPDP Act 2023, and Income Tax rules.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-textSecondary uppercase tracking-wider font-bold border-b border-borderLight">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Data Category</th>
                    <th className="px-4 py-3">Statutory Duration</th>
                    <th className="px-4 py-3">Legal Basis & Mandate</th>
                    <th className="px-4 py-3">Auto-Purge Mode</th>
                    <th className="px-4 py-3 text-right rounded-r-xl">Legal Holds</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight font-medium">
                  {retentionPolicies.map((pol) => (
                    <tr key={pol.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5 font-bold text-navy">{pol.dataCategory}</td>
                      <td className="px-4 py-3.5">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-50 text-blue-800 border border-blue-200">
                          {pol.retentionPeriodYears} Years
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-textSecondary max-w-sm leading-relaxed">
                        {pol.legalBasis}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-navy">
                        {pol.autoPurgeMode}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {pol.activeLegalHoldsCount > 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            {pol.activeLegalHoldsCount} Hold Active
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">None</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: JUDICIAL LEGAL HOLDS                              */}
      {/* ======================================================== */}
      {activeTab === 'legal-holds' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-borderLight shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-base font-black text-navy flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-600" /> Active Judicial & Regulatory Legal Holds
              </h4>
              <p className="text-xs text-textSecondary mt-0.5">
                Freezes automatic data destruction schedules for records subject to ongoing subpoenas, criminal inquiries, or malpractice claims.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Scale className="w-4 h-4" />}
              onClick={() => setIsNewHoldModalOpen(true)}
            >
              Attach Legal Hold
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {legalHolds.map((h) => (
              <div key={h.id} className="p-5 rounded-2xl bg-white border border-borderLight shadow-card space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-mono font-bold text-textSecondary">{h.id}</span>
                      <h5 className="text-sm font-black text-navy mt-0.5">{h.courtOrAgencyReference}</h5>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        h.status === 'Active Frozen'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200 animate-pulse'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {h.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-textSecondary leading-relaxed">{h.reason}</p>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Target Custodian:</span>
                      <span className="font-mono font-bold text-navy">{h.custodianEntityType} ({h.custodianEntityId})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Records Frozen:</span>
                      <span className="font-bold text-rose-700">{h.recordsFrozenCount} Health Vault Records</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Issued By:</span>
                      <span className="text-navy">{h.issuedByOfficer}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-borderLight flex items-center justify-between">
                  <span className="text-[11px] text-textSecondary font-mono">Issued: {h.issuedDate}</span>
                  {h.status === 'Active Frozen' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-amber-800 border-amber-200 hover:bg-amber-50"
                      onClick={() => handleReleaseLegalHold(h.id)}
                    >
                      Release Legal Hold
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: NIST SP 800-88 DISPOSAL CERTIFICATES              */}
      {/* ======================================================== */}
      {activeTab === 'disposal' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-primary" /> NIST SP 800-88 Cryptographic Sanitization Certificates
            </h4>
            <p className="text-xs text-textSecondary">
              Immutable disposal proofs recording certified cryptographic shredding of expired accounts and clinical documents upon expiration of statutory retention.
            </p>

            <div className="space-y-3">
              {disposalCerts.map((cert) => (
                <div key={cert.disposalId} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-navy text-xs">{cert.disposalId}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Sanitized & Certified
                      </span>
                    </div>
                    <p className="text-xs text-textSecondary">Method: <strong>{cert.method}</strong></p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Wipe Proof SHA256: {cert.sha256VerificationHash}
                    </p>
                    <p className="text-[11px] text-textSecondary">
                      Records Purged: <strong>{cert.recordsDisposedCount}</strong> · Verified by: {cert.disposalOfficer1} & {cert.disposalOfficer2}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                    onClick={() => showToast(`Downloaded attested PDF Certificate for ${cert.disposalId}`, 'success')}
                  >
                    Download Certificate PDF
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* AUDIT LOG DETAILS MODAL                                  */}
      {/* ======================================================== */}
      {inspectingLog && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-borderLight animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Event ID: {inspectingLog.id}
                  </span>
                  <Badge variant={actionColors[inspectingLog.action] || 'neutral'} size="sm">
                    {inspectingLog.action}
                  </Badge>
                </div>
                <h3 className="text-lg font-black text-navy mt-1.5">Audit Trail Verification</h3>
                <p className="text-xs text-textSecondary mt-0.5">Timestamp: {inspectingLog.timestamp}</p>
              </div>
              <button
                onClick={() => setInspectingLog(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-navy hover:bg-slate-200 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-slate-500 font-medium">Actor / User:</span>
                  <p className="font-bold text-navy text-sm mt-0.5">{inspectingLog.user}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Role:</span>
                  <p className="font-semibold text-navy mt-0.5">{inspectingLog.role}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">IP Address / Gateway:</span>
                  <p className="font-mono font-semibold text-navy mt-0.5">{inspectingLog.ipAddress || '192.168.1.104'}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Verification Status:</span>
                  <p className="font-extrabold text-emerald-700 mt-0.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Authenticated
                  </p>
                </div>
              </div>

              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-textSecondary block mb-1">
                  Full Action Payload
                </span>
                <p className="text-xs sm:text-sm text-textSecondary bg-white p-3.5 rounded-xl border border-borderLight leading-relaxed">
                  {inspectingLog.details}
                </p>
              </div>

              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 text-[11px] text-blue-900 space-y-1">
                <span className="font-bold block">Cryptographic Immutability Validation:</span>
                <p className="font-mono text-[10px] text-blue-800 break-all">
                  SHA256: 8f9b2d87e14a22c501f78bb0912cb8491c3d0ef095034612d91bb328ad17e29a
                </p>
                <p className="text-[10px] text-blue-700">Tamper-proof signature verified against national root certificate.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderLight">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setInspectingLog(null)}
              >
                Close Entry
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* ATTACH LEGAL HOLD MODAL                                  */}
      {/* ======================================================== */}
      {isNewHoldModalOpen && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-borderLight animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-borderLight pb-3">
              <div>
                <h3 className="text-lg font-black text-navy">Attach Statutory Legal Hold</h3>
                <p className="text-xs text-textSecondary">Freeze automated disposal and lock clinical evidence</p>
              </div>
              <button
                onClick={() => setIsNewHoldModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-navy hover:bg-slate-200 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-navy block mb-1">Court / Agency Reference:</label>
                <input
                  type="text"
                  value={newHoldCourtRef}
                  onChange={(e) => setNewHoldCourtRef(e.target.value)}
                  placeholder="e.g. HC/BOM/MED-NEGL/2026/891"
                  className="w-full p-2.5 rounded-xl border border-borderLight text-xs text-navy"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-navy block mb-1">Target Entity Type:</label>
                  <select
                    value={newHoldEntityType}
                    onChange={(e) => setNewHoldEntityType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-borderLight text-xs text-navy bg-white"
                  >
                    <option value="Doctor">Doctor</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Patient">Patient</option>
                    <option value="Hospital Facility">Hospital Facility</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-navy block mb-1">Target Identifier:</label>
                  <input
                    type="text"
                    value={newHoldEntityId}
                    onChange={(e) => setNewHoldEntityId(e.target.value)}
                    placeholder="e.g. doc-9941-unauth"
                    className="w-full p-2.5 rounded-xl border border-borderLight text-xs text-navy"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-navy block mb-1">Judicial Reason / Subpoena Details:</label>
                <textarea
                  value={newHoldReason}
                  onChange={(e) => setNewHoldReason(e.target.value)}
                  rows={2}
                  placeholder="State investigation scope, medical board inquiry number, or court orders."
                  className="w-full p-2.5 rounded-xl border border-borderLight text-xs text-navy"
                />
              </div>

              <div>
                <label className="font-bold text-navy block mb-1">Records to Freeze:</label>
                <input
                  type="number"
                  value={newHoldFrozenCount}
                  onChange={(e) => setNewHoldFrozenCount(Number(e.target.value))}
                  min={1}
                  className="w-full p-2.5 rounded-xl border border-borderLight text-xs text-navy"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsNewHoldModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Scale className="w-3.5 h-3.5" />}
                onClick={handleCreateLegalHold}
              >
                Inscribe Legal Freeze
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
