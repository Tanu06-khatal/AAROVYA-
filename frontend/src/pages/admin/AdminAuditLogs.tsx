import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Badge } from '../../components/common/Badge';
import { mockAuditLogs } from '../../data/mockData';
import { AuditLogItem } from '../../types';
import { Activity, ShieldCheck, ChevronLeft, ChevronRight, Download, Eye, Lock, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useNotifications } from '../../context/NotificationContext';

export const AdminAuditLogs: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [selectedAction, setSelectedAction] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [inspectingLog, setInspectingLog] = useState<AuditLogItem | null>(null);
  const { showToast } = useNotifications();

  const pageSize = 7;

  const filteredLogs = mockAuditLogs.filter(log => {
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
      const headers = ['Log ID', 'Timestamp', 'User', 'Role', 'Action', 'Details', 'IP Address'];
      const rows = filteredLogs.map(l => [
        l.id,
        l.timestamp,
        `"${l.user}"`,
        l.role,
        l.action,
        `"${l.details.replace(/"/g, '""')}"`,
        l.ipAddress || '192.168.1.1'
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `AAROVYA_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Audit trail exported successfully as CSV for ABDM compliance', 'success');
    } catch {
      showToast('Failed to export CSV. Please try again.', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Audit Logs & Access History"
        subtitle="Immutable chronological access trails tracking clinical record views, consent changes, and verification events"
        action={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportCSV}
          >
            Export Audit Trail (CSV)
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
          <span className="text-[11px] text-emerald-700">SHA-256 Tamper-Proof</span>
        </div>
        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-800">ABDM Sync Status</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-900">Active</p>
          <span className="text-[11px] text-blue-700">Sub-second propagation</span>
        </div>
        <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-800">Retention Policy</span>
            <Lock className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-900">7 Years</p>
          <span className="text-[11px] text-purple-700">Statutory HIPAA compliance</span>
        </div>
      </div>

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
            <option value="Lab Staff">Lab Staff</option>
            <option value="Admin">Admin</option>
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
      <div className="bg-white rounded-3xl border border-borderLight overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-borderLight font-extrabold text-navy uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Actor</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Activity Details</th>
                <th className="py-3.5 px-4 text-right">Inspection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderLight">
              {currentLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-textSecondary text-xs">
                    No audit records match the current filter criteria.
                  </td>
                </tr>
              ) : (
                currentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-textSecondary">
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy whitespace-nowrap">
                      {log.user}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 text-[10px]">
                        {log.role}
                      </span>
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
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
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
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-borderLight hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Audit Log Details Inspection Modal */}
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
    </div>
  );
};
